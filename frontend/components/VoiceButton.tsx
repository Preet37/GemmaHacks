"use client";

import { useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

const USE_NATIVE_AUDIO = process.env.NEXT_PUBLIC_GEMMA_PROVIDER !== "google";

interface SpeechRecognitionResultLike {
  results: { 0: { transcript: string } }[];
}

export default function VoiceButton({
  onRecorded,
  onTranscribed,
  disabled,
}: {
  /** Ollama path — Gemma 4 hears the raw audio directly. */
  onRecorded: (blob: Blob) => void;
  /** Google path fallback — hosted Gemma 4 doesn't expose audio input, so the browser transcribes locally first. */
  onTranscribed: (text: string) => void;
  disabled?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const startNative = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      stream.getTracks().forEach((t) => t.stop());
      onRecorded(blob);
    };
    recorder.start();
    recorderRef.current = recorder;
    setRecording(true);
  };

  const startBrowserSTT = () => {
    type SpeechRecognitionCtor = new () => {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (e: SpeechRecognitionResultLike) => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };
    const Ctor = (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor })
      .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;

    if (!Ctor) {
      alert("Your browser doesn't support speech recognition — try Chrome, or type your question instead.");
      return;
    }

    const recognition = new Ctor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      if (transcript) onTranscribed(transcript);
    };
    recognition.onend = () => setRecording(false);
    recognition.start();
    recognitionRef.current = recognition;
    setRecording(true);
  };

  const start = () => (USE_NATIVE_AUDIO ? startNative() : startBrowserSTT());

  const stop = () => {
    recorderRef.current?.stop();
    recognitionRef.current?.stop();
    setRecording(false);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={recording ? stop : start}
      title={recording ? "Stop recording" : "Record a voice question"}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-40 ${
        recording
          ? "border-coral bg-coral/15 text-coral animate-pulse"
          : "border-cream-0/15 text-cream-1 hover:border-gold/50 hover:text-gold"
      }`}
    >
      {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </button>
  );
}
