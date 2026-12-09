import { NextResponse } from "next/server";
import { COMPANY, TRADING_NAME } from "@/lib/company";
import { looksLikeEmail, readField, sendToInbox } from "@/lib/mail";

/*
  The chat widget's messages.

  Each one is emailed to the business, the same way the enquiry form and
  the newsletter signup are. There is no socket, no queue and no agent
  console, because there is nobody sitting at one — so the widget says it
  replies by email rather than implying somebody is reading right now.

  If Clickworks ever wants genuine live chat, that is a hosted service
  (Crisp, Intercom, tawk.to) plus somebody staffing it, and this route is
  what it would replace.
*/

const MAX_MESSAGE = 2000;

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "We could not read that." },
      { status: 400 },
    );
  }

  // Same trap as the other two forms.
  if (readField(form, "website")) {
    return NextResponse.json({});
  }

  const email = readField(form, "email");
  const message = readField(form, "message");

  if (!message) {
    return NextResponse.json(
      { error: "Please write a message." },
      { status: 400 },
    );
  }
  if (message.length > MAX_MESSAGE) {
    return NextResponse.json(
      { error: "That message is too long." },
      { status: 400 },
    );
  }
  if (!email) {
    return NextResponse.json(
      { error: "Please add your email so we can reply." },
      { status: 400 },
    );
  }
  if (email.length > 254 || !looksLikeEmail(email)) {
    return NextResponse.json(
      { error: "That email address does not look right." },
      { status: 400 },
    );
  }

  const sent = await sendToInbox({
    label: "chat message",
    subject: `${TRADING_NAME} chat message`,
    text: [`From: ${email}`, "", message].join("\n"),
    replyTo: email,
  });

  if (!sent.ok) {
    return NextResponse.json(
      {
        error:
          sent.reason === "unconfigured"
            ? `Chat is not connected yet. Please email ${COMPANY.contactEmail}.`
            : `That did not go through. Please email ${COMPANY.contactEmail}.`,
      },
      { status: sent.reason === "unconfigured" ? 503 : 502 },
    );
  }

  return NextResponse.json({});
}
