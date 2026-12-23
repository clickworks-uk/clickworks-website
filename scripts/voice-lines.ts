/* Prints every sentence Felix can say, for scripts/voice.py to record. */
import { everyAnswer } from "../lib/felix-answers";
import { sentences } from "../lib/felix-speech";
import { CALL_LINES } from "../lib/felix-call-lines";

const lines = [...Object.values(CALL_LINES), ...everyAnswer()].flatMap(sentences);
console.log(JSON.stringify([...new Set(lines)]));
