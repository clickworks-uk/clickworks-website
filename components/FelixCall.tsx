"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import { clsx } from "@/lib/clsx";
import { FelixOrb } from "@/components/FelixOrb";
import { FELIX_NAME } from "@/lib/felix";
import { CALL_LINES } from "@/lib/felix-call-lines";
import { heardSoFar } from "@/lib/felix-hearing";
import { sentences } from "@/lib/felix-speech";

/*
  Calling Felix: a full screen with him on it, talking.

  His voice is recorded audio (public/voice, made by scripts/voice.py), so it
  sounds the same on every device and does not depend on the device having a
  voice of its own. A sentence with no recording falls back to that voice.

  Listening is the browser's own speech recognition. It takes turns with his
  speaking, or he would hear and answer himself. Tap him to cut in. It stays
  open through pauses and sends only once you have gone quiet. Where a
  browser cannot listen, the questions on screen can be tapped instead and he
  still answers out loud.
*/

/** Quiet for this long after some words means the question is finished. */
const DONE_AFTER_MS = 1600;
/** And this long with no words at all closes the microphone for a moment. */
const NOTHING_AFTER_MS = 9000;

const STARTERS = ["How do you work?", "What can you do for me?", "What does it cost?"];

/** A moment of silence, played on the tap that starts the call so that later
    audio is allowed to play without another one. */
const SILENCE = "data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export function unlockAudio(): HTMLAudioElement {
  const audio = new Audio(SILENCE);
  void audio.play().catch(() => {});
  return audio;
}

/** The parts of the browser's speech recognition used here. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function recogniser(): (new () => Recognition) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type Recordings = Record<string, [file: string, loudness: string]>;
type Phase = "speaking" | "listening" | "thinking" | "paused" | "tap";

const WORDS: Record<Phase, string> = {
  speaking: "Speaking… tap him to cut in",
  listening: "Listening… go ahead",
  thinking: "Thinking…",
  paused: "Tap him when you want to speak",
  tap: `Tap ${FELIX_NAME} to hear him`,
};

export function FelixCall({
  audio,
  onAsk,
  onEnd,
}: {
  /** Already unlocked by the tap that started the call. */
  audio: HTMLAudioElement;
  /** Puts the question in the chat and resolves with Felix's answer. */
  onAsk: (question: string) => Promise<string | null>;
  onEnd: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("speaking");
  const [caption, setCaption] = useState("");
  const [heard, setHeard] = useState("");
  const [level, setLevel] = useState(0);
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useState(0);
  const endRef = useRef<HTMLButtonElement>(null);

  // The latest callbacks, so a long call never works from old ones.
  const askRef = useRef(onAsk);
  askRef.current = onAsk;
  const endCallRef = useRef(onEnd);
  endCallRef.current = onEnd;

  const actions = useRef({
    tap: () => {},
    mute: () => {},
    ask: (_question: string) => {},
  });

  useEffect(() => {
    const Speech = recogniser();
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    let over = false;
    let micOff = false;
    let current: Recognition | null = null;
    let now: Phase = "speaking";
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pause: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let silences = 0;
    let resume = () => {};
    // Moves on whenever something new starts, so that whatever was
    // interrupted does not carry on.
    let step = 0;

    const set = (next: Phase) => {
      now = next;
      setPhase(next);
    };

    const recordings: Promise<Recordings> = fetch("/voice/index.json")
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));

    const quiet = () => {
      step++;
      clearTimeout(timer);
      clearTimeout(pause);
      cancelAnimationFrame(frame);
      setLevel(0);
      audio.onended = audio.onerror = null;
      // The silent clip is left to finish: it is what unlocks sound on phones.
      if (!audio.src.startsWith("data:")) audio.pause();
      synth?.cancel();
      const was = current;
      current = null;
      was?.abort();
    };

    const say = async (text: string, then: () => void) => {
      quiet();
      const mine = step;
      set("speaking");
      const known = await recordings;
      let lines = sentences(text);
      // A new article may not be recorded yet: point at the chat rather than
      // have a different voice read it.
      if (Object.keys(known).length && lines.some((l) => !known[l])) lines = sentences(CALL_LINES.inChat);

      const line = (index: number) => {
        if (over || mine !== step) return;
        if (index >= lines.length) {
          setLevel(0);
          return then();
        }
        const words = lines[index];
        setCaption(words);
        let finished = false;
        const next = () => {
          if (finished || mine !== step) return;
          finished = true;
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          line(index + 1);
        };
        const recording = known[words];

        if (recording) {
          const [file, loudness] = recording;
          const move = () => {
            if (mine !== step) return;
            setLevel(Number(loudness[Math.floor(audio.currentTime * 20)] ?? 0) / 9);
            frame = requestAnimationFrame(move);
          };
          // Only this file finishing counts: the clip before it can report
          // its end late.
          audio.onended = audio.onerror = () => {
            if (audio.src.endsWith(file) && (audio.ended || audio.error)) next();
          };
          audio.src = `/voice/${file}`;
          audio.play().then(move, (error: Error) => {
            if (error.name !== "NotAllowedError" || mine !== step) return next();
            // The browser wants one more tap before it will play.
            resume = () => void say(text, then);
            set("tap");
          });
        } else if (synth) {
          const utterance = new SpeechSynthesisUtterance(words);
          utterance.lang = "en-GB";
          utterance.onend = next;
          utterance.onerror = next;
          const flap = (at: number) => {
            if (mine !== step) return;
            setLevel(Math.abs(Math.sin(at / 90)) * 0.7);
            frame = requestAnimationFrame(flap);
          };
          frame = requestAnimationFrame(flap);
          synth.speak(utterance);
          timer = setTimeout(next, 3000 + words.length * 90);
        } else {
          // Nothing to speak with: leave the words on screen long enough to read.
          timer = setTimeout(next, 1000 + words.length * 60);
        }
      };
      line(0);
    };

    const listen = () => {
      if (over) return;
      quiet();
      if (!Speech || micOff) return set("paused");

      const recognition = new Speech();
      current = recognition;
      recognition.lang = "en-GB";
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 3;
      let words = "";
      let blocked = false;

      const stopAfter = (ms: number) => {
        clearTimeout(pause);
        pause = setTimeout(() => recognition.stop(), ms);
      };
      recognition.onresult = (event) => {
        words = heardSoFar(event.results);
        if (!words) return;
        // Shown as it arrives, so you can see you are being heard.
        setHeard(words);
        stopAfter(DONE_AFTER_MS);
      };
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          blocked = true;
          setNotice("Your microphone is blocked for this site. Tap a question below and I will answer out loud.");
        } else if (event.error === "network" || event.error === "audio-capture") {
          blocked = true;
          setNotice("I cannot hear you on this device. Tap a question below and I will answer out loud.");
        }
      };
      recognition.onend = () => {
        if (over || current !== recognition) return;
        clearTimeout(pause);
        current = null;
        if (blocked) return set("paused");
        if (words) {
          silences = 0;
          return void ask(words);
        }
        // Keep the line open through a few quiet spells, then wait for a tap.
        if (++silences < 3) timer = setTimeout(listen, 250);
        else set("paused");
      };

      try {
        recognition.start();
        stopAfter(NOTHING_AFTER_MS);
        set("listening");
      } catch {
        set("paused");
      }
    };

    const ask = async (question: string) => {
      quiet();
      const mine = step;
      setHeard(question);
      setCaption("");
      set("thinking");
      const answer = await askRef.current(question);
      if (over || mine !== step) return;
      void say(answer ?? CALL_LINES.again, listen);
    };

    actions.current = {
      tap: () => {
        silences = 0;
        if (now === "tap") {
          unlock();
          resume();
        } else if (now !== "thinking") listen();
      },
      mute: () => {
        micOff = !micOff;
        setMuted(micOff);
        if (micOff && now === "listening") {
          quiet();
          set("paused");
        } else if (!micOff && now === "paused") {
          silences = 0;
          listen();
        }
      },
      ask: (question) => {
        silences = 0;
        void ask(question);
      },
    };
    const unlock = () => void audio.play().catch(() => {});

    if (!Speech) {
      setNotice("This browser cannot hear you. Tap a question below and I will answer out loud.");
    }
    void say(CALL_LINES.greeting, listen);

    // Escape hangs up, and leaves the chat open underneath.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      endCallRef.current();
    };
    window.addEventListener("keydown", onKey, true);
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const clock = setInterval(() => setSeconds((value) => value + 1), 1000);
    endRef.current?.focus();

    // Hanging up turns everything off.
    return () => {
      over = true;
      quiet();
      clearInterval(clock);
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = scroll;
    };
  }, [audio]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Call with ${FELIX_NAME}`}
      className="fixed inset-0 z-[80] flex flex-col items-center overflow-y-auto px-5 pb-8 pt-6 text-center font-retro text-white [font-synthesis:none]"
      style={{
        background:
          "radial-gradient(90% 55% at 100% 0%, rgba(30,60,160,0.85), transparent 70%), radial-gradient(90% 55% at 0% 100%, rgba(168,30,104,0.8), transparent 70%), #060a15",
      }}
    >
      <p className="text-2xl uppercase tracking-[0.12em]">{FELIX_NAME}</p>
      <p className="mt-2 text-xs uppercase tracking-[0.35em] text-white/75">
        AI Assistant
      </p>
      <p className="mt-2 text-xs tabular-nums text-white/60">{time}</p>

      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-6 py-4">
        <button
          type="button"
          onClick={() => actions.current.tap()}
          aria-label={phase === "speaking" ? "Cut in and speak" : phase === "tap" ? `Hear ${FELIX_NAME}` : "Speak"}
          className="relative flex size-[min(15rem,34svh)] shrink-0 items-center justify-center rounded-full"
        >
          {/*
            Screen blending drops the picture's black, leaving only the light
            on the call's own background. It swells with his voice.
          */}
          <span
            className={clsx(
              "flex size-full mix-blend-screen transition-transform duration-100 motion-reduce:transition-none",
              (phase === "listening" || phase === "thinking") && "animate-pulse motion-reduce:animate-none",
            )}
            style={{ transform: `scale(${1.15 + level * 0.3})` }}
          >
            <FelixOrb className="size-full" />
          </span>
        </button>

        <div className="min-h-[7rem] max-w-md">
          <p role="status" className="text-sm font-medium text-white/70">
            {WORDS[phase]}
          </p>
          {heard ? <p className="mt-2 text-sm text-white/60">You: {heard}</p> : null}
          <p className="mt-2 text-balance text-lg leading-snug">{caption}</p>
        </div>
      </div>

      {notice ? (
        <p role="alert" className="mb-3 max-w-md text-sm text-white/85">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-center gap-2">
        {STARTERS.map((starter) => (
          <button
            key={starter}
            type="button"
            onClick={() => actions.current.ask(starter)}
            className="min-h-11 rounded-full border border-white/35 px-4 text-sm transition-colors hover:bg-white/10"
          >
            {starter}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-6">
        <button
          type="button"
          onClick={() => actions.current.mute()}
          aria-pressed={muted}
          aria-label={muted ? "Turn microphone on" : "Mute microphone"}
          className={clsx(
            "flex size-14 items-center justify-center rounded-full transition-colors",
            muted ? "bg-white text-ink" : "bg-white/15 hover:bg-white/25",
          )}
        >
          {muted ? <MicOff className="size-6" /> : <Mic className="size-6" />}
        </button>
        <button
          ref={endRef}
          type="button"
          onClick={onEnd}
          aria-label="End the call"
          className="flex size-16 items-center justify-center rounded-full bg-red-600 transition-colors hover:bg-red-700"
        >
          <PhoneOff className="size-7" />
        </button>
      </div>
    </div>
  );
}
