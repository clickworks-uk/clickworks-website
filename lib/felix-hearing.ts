/*
  Turning what the browser thinks it heard into the question to ask.
*/

type Result = ArrayLike<{ transcript: string }>;

/** Words Felix knows how to answer. A guess containing them is the likelier one. */
const KNOWN =
  /clickworks|price|cost|how much|service|work|book|receptionist|invoice|lead|web|brand|social|seo|geo|automat|integrat|audit|e-?mail|phone|whats ?app|human|person|project|address/gi;

/** Ways these get misheard. */
function tidy(text: string): string {
  return text.replace(/\bclick works?\b/gi, "Clickworks").replace(/\bwhat'?s up (number|chat)\b/gi, "WhatsApp $1");
}

/** The browser's guesses for one stretch of speech: the one that makes most sense here. */
function best(result: Result): string {
  let pick = "";
  let score = -1;
  // The browser lists its most confident guess first, and it keeps a tie.
  for (let i = 0; i < result.length; i++) {
    const guess = tidy(result[i].transcript).trim();
    const matches = guess.match(KNOWN)?.length ?? 0;
    if (matches > score) {
      pick = guess;
      score = matches;
    }
  }
  return pick;
}

/** Everything said so far in this turn. */
export function heardSoFar(results: ArrayLike<Result>): string {
  let text = "";
  for (let i = 0; i < results.length; i++) {
    const part = best(results[i]);
    if (!part) continue;
    // Android starts each new result by repeating what it already gave.
    text = part.toLowerCase().startsWith(text.toLowerCase()) ? part : `${text} ${part}`;
  }
  return text;
}
