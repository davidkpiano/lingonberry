import { useState, useRef, useCallback, useEffect } from "react";
import { Mic } from "lucide-react";
import { Button } from "~/components/ui/button";
import { createSpeechRecognition } from "../../lib/speech";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
}

export function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [recording, setRecording] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<ReturnType<
    typeof createSpeechRecognition
  > | null>(null);

  useEffect(() => {
    const rec = createSpeechRecognition(
      (transcript) => {
        setRecording(false);
        onTranscript(transcript);
      },
      () => {
        setRecording(false);
      },
    );
    recognitionRef.current = rec;
    setSupported(rec.isSupported);
  }, [onTranscript]);

  const toggle = useCallback(() => {
    if (!recognitionRef.current) return;
    if (recording) {
      recognitionRef.current.stop();
      setRecording(false);
    } else {
      recognitionRef.current.start();
      setRecording(true);
    }
  }, [recording]);

  if (!supported) return null;

  return (
    <Button
      onClick={toggle}
      variant={recording ? "default" : "ghost"}
      size="icon"
      className={`rounded-full shrink-0 ${
        recording
          ? "bg-destructive text-destructive-foreground animate-pulse"
          : "text-muted-foreground"
      }`}
      aria-label={recording ? "Stop recording" : "Start recording"}
    >
      <Mic className="size-4" />
    </Button>
  );
}
