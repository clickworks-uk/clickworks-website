import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { takeAttempt } from "@/lib/auth/rate-limit";
import {
  FELIX_GATEWAY_MODEL,
  FELIX_MODEL,
  MAX_MESSAGE,
  MAX_TURNS,
  felixConfigured,
  felixSystemPrompt,
  type FelixTurn,
} from "@/lib/felix";

/*
  Felix's replies, streamed as plain text.

  Streamed because the alternative is a visitor watching a spinner for
  several seconds and deciding the thing is broken. Plain text rather than
  SSE because there is one stream of one kind of token and a protocol
  would be ceremony.

  This endpoint costs money per call and sits on the public internet with
  no login in front of it, so the two things it does before calling the
  model are check the shape of what arrived and count how often this
  address has been here.
*/

/** Per IP, per fifteen-minute window. Generous for a person, not for a script. */
const LIMIT = 40;

export async function POST(request: Request) {
  if (!felixConfigured()) {
    return Response.json(
      { error: "Felix is not switched on yet." },
      { status: 503 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!takeAttempt(`felix:${ip}`, LIMIT)) {
    return Response.json(
      {
        error:
          "That is a lot of questions in a short time. Give it a few minutes, or email us.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "We could not read that." }, { status: 400 });
  }

  const turns = readTurns(body);
  if (!turns) {
    return Response.json({ error: "We could not read that." }, { status: 400 });
  }
  if (turns.length === 0 || turns[turns.length - 1].role !== "user") {
    return Response.json({ error: "Ask something first." }, { status: 400 });
  }

  let client: Anthropic;
  let model: string;
  try {
    ({ client, model } = await connect());
  } catch (error) {
    console.error("[felix] no way to reach a model:", describe(error));
    return Response.json(
      { error: "Felix is not answering just now.", offline: true },
      { status: 503 },
    );
  }

  try {
    const stream = client.messages.stream({
      model,
      max_tokens: 1024,
      // Low: these are short factual answers about a small business, and a
      // visitor waiting on a chat bubble notices every extra second.
      output_config: { effort: "low" },
      system: felixSystemPrompt(),
      messages: turns,
    });

    /*
      Wait for the first words before committing to a 200.

      Once a byte of the body has gone out there is no way back: a failure
      after that can only be appended to a half-written reply, which is how
      a visitor ends up reading "Something went wrong at my end" in Felix's
      own voice. Nearly every failure that matters — a rejected key, no
      credit on the account, a model this account cannot reach — happens
      before the first token, so holding the response until then turns all
      of them into a clean "he is not answering" instead.
    */
    const events = stream[Symbol.asyncIterator]();
    let opening = "";

    try {
      for (;;) {
        const { value, done } = await events.next();
        if (done) break;
        if (
          value.type === "content_block_delta" &&
          value.delta.type === "text_delta"
        ) {
          opening = value.delta.text;
          break;
        }
      }
    } catch (error) {
      console.error("[felix] model call failed:", describe(error));
      stream.abort();
      return Response.json(
        {
          error: "Felix is not answering just now.",
          /*
            Tells the panel to stop offering a chat box and show the enquiry
            form instead. These are the failures a visitor cannot do
            anything about and that will not fix themselves on a retry.
          */
          offline: isPersistent(error),
        },
        { status: 503 },
      );
    }

    const encoder = new TextEncoder();
    const out = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          if (opening) controller.enqueue(encoder.encode(opening));

          for (;;) {
            const { value, done } = await events.next();
            if (done) break;
            if (
              value.type === "content_block_delta" &&
              value.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(value.delta.text));
            }
          }

          const final = await stream.finalMessage();
          if (final.stop_reason === "refusal") {
            controller.enqueue(
              encoder.encode(
                "\n\nI am not able to help with that one. Email us at the address in the footer and a person will pick it up.",
              ),
            );
          }
        } catch (error) {
          // Mid-answer now, so the only option left is to say so in place.
          console.error("[felix] stream broke mid-answer:", describe(error));
          controller.enqueue(
            encoder.encode(
              "\n\nI lost my train of thought there. Ask me again?",
            ),
          );
        } finally {
          controller.close();
        }
      },
      cancel() {
        // The visitor closed the panel or navigated away mid-answer.
        stream.abort();
      },
    });

    return new Response(out, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    console.error("[felix] request failed before streaming:", describe(error));
    return Response.json(
      { error: "Felix could not be reached just now." },
      { status: 502 },
    );
  }
}

/**
 * An error, reduced to what is safe to write to a log.
 *
 * The status and the API's own error type are what say whether this is a
 * billing problem, a bad key or a model this account cannot reach. The
 * message is included because Anthropic's are specific and useful; the
 * request body and the key never are.
 */
function isPersistent(error: unknown): boolean {
  if (!(error instanceof Anthropic.APIError)) return false;
  // 401 a rejected key, 403 a forbidden one, 400 most often no credit,
  // 404 a model this account cannot reach. None of these come good on a
  // second try, and none of them are the visitor's problem to solve.
  return (
    error.status === 400 ||
    error.status === 401 ||
    error.status === 403 ||
    error.status === 404
  );
}

function describe(error: unknown): string {
  if (error instanceof Anthropic.APIError) {
    const type =
      (error.error as { error?: { type?: string } } | undefined)?.error?.type ??
      "unknown";
    return `${error.constructor.name} status=${error.status} type=${type} message=${error.message}`;
  }
  if (error instanceof Error) {
    return `${error.constructor.name}: ${error.message}`;
  }
  return "non-error thrown";
}

/**
 * Where his answers come from.
 *
 * An Anthropic key, if one is set, goes straight to Anthropic. Otherwise the
 * request goes through Vercel's AI Gateway with the token Vercel issues to
 * this function, so there is no secret to store. The token rotates, which is
 * why it is asked for on every request.
 */
async function connect(): Promise<{ client: Anthropic; model: string }> {
  if (process.env.ANTHROPIC_API_KEY) {
    return { client: new Anthropic(), model: FELIX_MODEL };
  }
  return {
    client: new Anthropic({
      apiKey: await getVercelOidcToken(),
      baseURL: "https://ai-gateway.vercel.sh",
    }),
    model: FELIX_GATEWAY_MODEL,
  };
}

/**
 * Read the conversation off the request, or null if it is not one.
 *
 * Only the last MAX_TURNS are kept and each message is capped: the browser
 * sends the whole thread back every time, and the whole thread is whatever
 * the browser says it is.
 */
function readTurns(body: unknown): FelixTurn[] | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw)) return null;

  const turns: FelixTurn[] = [];
  for (const entry of raw.slice(-MAX_TURNS)) {
    if (typeof entry !== "object" || entry === null) return null;
    const { role, content } = entry as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;

    const trimmed = content.trim();
    if (!trimmed) continue;
    turns.push({ role, content: trimmed.slice(0, MAX_MESSAGE) });
  }

  return turns;
}
