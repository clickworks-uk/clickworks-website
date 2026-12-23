import { COMPANY } from "@/lib/company";

/*
  How an answer is said out loud. The voice recordings are made from these
  same two functions (scripts/voice-lines.ts), so change them together with
  a fresh recording.
*/

/** An answer as it should be said, not as it is written. */
export function spoken(text: string): string {
  return text
    .replace(/\s*at \/resources\/[\w-]+/g, ". I have put the link in the chat.")
    .replace(/\/enquiry(\?[\w=-]+)?/g, "the enquiry page")
    .replace(/, at \/about\b/g, "")
    .replace(/\/projects\b/g, "the projects page")
    .replace(/\/privacy\b/g, "the privacy page")
    .replace(COMPANY.contactEmail, "info at get clickworks dot com")
    .replace(`at ${COMPANY.whatsapp}`, "on the number in the chat")
    .replace(/"/g, "")
    .replace(/([.?!])\./g, "$1");
}

export function sentences(text: string): string[] {
  return (spoken(text).match(/[^.!?]+[.!?]*/g) ?? [])
    // A closing quote belongs to the sentence before it, not the next one.
    .map((part) => part.replace(/^[”’")\]\s]+/, "").trim())
    .filter((part) => /[a-z]/i.test(part));
}
