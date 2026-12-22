"use client";

import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { FELIX_NAME } from "@/lib/felix";
import { COMPANY } from "@/lib/company";

/*
  Calling Felix, for free.

  No telephone and no paid voice service: the visitor's own browser turns
  their speech into text, the question goes to the same place a typed one
  would, and the browser reads the answer back. Chrome, Edge and Safari can
  do this; Firefox cannot listen, and is told so.

  Listening and speaking take turns, never both at once, or he would hear
  himself and answer his own voice.
*/

const GREETING = `Hi, I'm ${FELIX_NAME}. What can I help you with?`;

/** The parts of the browser's speech recognition used here. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

function recogniser(): (new () => Recognition) | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** An answer as it should be said out loud, not as it is written. */
export function spoken(text: string): string {
  return text
    .replace(/\s*at \/resources\/[\w-]+/g, ". I have put the link in the chat")
    .replace(/\/enquiry(\?[\w=-]+)?/g, "the enquiry page")
    .replace(/\/projects\b/g, "the projects page")
    .replace(/\/privacy\b/g, "the privacy page")
    .replace(COMPANY.contactEmail, "info at get clickworks dot com");
}

type Phase = "speaking" | "listening" | "thinking" | "paused";

const WORDS: Record<Phase, string> = {
  speaking: `${FELIX_NAME} is speaking…`,
  listening: "Listening… go ahead",
  thinking: "Thinking…",
  paused: "Tap the microphone when you want to speak",
};

export function FelixCall({
  onAsk,
}: {
  /** Puts the question in the chat and resolves with Felix's answer. */
  onAsk: (question: string) => Promise<string | null>;
}) {
  const [phase, setPhase] = useState<Phase>("speaking");
  const [problem, setProblem] = useState("");

  // The latest onAsk, so a long call never asks with an old conversation.
  const askRef = useRef(onAsk);
  askRef.current = onAsk;

  const listenRef = useRef<() => void>(() => {});

  useEffect(() => {
    const Speech = recogniser();
    if (!Speech) {
      setProblem("This browser cannot take voice calls. Try Chrome, Edge or Safari, or type below.");
      return;
    }

    let over = false;
    let current: Recognition | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const synth = window.speechSynthesis;
    // Moves on whenever he starts to speak or listen, so that being cut off
    // does not also count as having finished.
    let step = 0;

    const say = (text: string, then: () => void) => {
      if (over) return;
      setPhase("speaking");
      synth.cancel();
      // Sentence by sentence: some browsers cut a long utterance off.
      const parts = spoken(text).match(/[^.!?]+[.!?]*/g) ?? [text];
      const voice = synth.getVoices().find((v) => v.lang === "en-GB");
      const mine = ++step;
      const done = () => {
        if (mine !== step || over) return;
        step++;
        clearTimeout(timer);
        then();
      };
      parts.forEach((part, index) => {
        const utterance = new SpeechSynthesisUtterance(part.trim());
        utterance.lang = "en-GB";
        if (voice) utterance.voice = voice;
        if (index === parts.length - 1) {
          utterance.onend = done;
          utterance.onerror = done;
        }
        synth.speak(utterance);
      });
      // In case the browser never says it has finished.
      timer = setTimeout(done, 4000 + text.length * 90);
    };

    const listen = () => {
      if (over) return;
      step++;
      current?.abort();
      clearTimeout(timer);
      synth.cancel();

      const recognition = new Speech();
      current = recognition;
      recognition.lang = "en-GB";
      recognition.interimResults = false;
      recognition.continuous = false;
      let heard = "";
      let blocked = false;

      recognition.onresult = (event) => {
        heard = event.results[0]?.[0]?.transcript?.trim() ?? "";
      };
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          blocked = true;
          setProblem("The microphone is blocked. Allow it for this site, then call again.");
        } else if (event.error === "network" || event.error === "audio-capture") {
          blocked = true;
          setProblem("I cannot hear you on this device. Please type your question below.");
        }
      };
      recognition.onend = async () => {
        if (over || blocked || current !== recognition) return;
        // Silence: stop and wait, rather than listening forever.
        if (!heard) return setPhase("paused");
        setPhase("thinking");
        const answer = await askRef.current(heard);
        if (over) return;
        if (!answer) return say("Sorry, I did not get that. Could you say it again?", listen);
        say(answer, listen);
      };

      try {
        recognition.start();
        setPhase("listening");
      } catch {
        // Some phones only allow listening straight after a tap.
        setPhase("paused");
      }
    };

    listenRef.current = listen;
    say(GREETING, listen);

    // Hanging up, or closing the panel, turns the microphone off.
    return () => {
      over = true;
      clearTimeout(timer);
      current?.abort();
      synth.cancel();
    };
  }, []);

  if (problem) {
    return (
      <p role="alert" className="text-center text-xs text-ink-muted">
        {problem}
      </p>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => listenRef.current()}
        disabled={phase === "thinking"}
        aria-label={phase === "speaking" ? "Stop him and speak" : "Speak"}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-opacity hover:opacity-90 disabled:opacity-30"
      >
        <Mic className={phase === "listening" ? "size-5 animate-pulse motion-reduce:animate-none" : "size-5"} />
      </button>
      <p role="status" className="text-sm text-ink">
        {WORDS[phase]}
      </p>
    </div>
  );
}
