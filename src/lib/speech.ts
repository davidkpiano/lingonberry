type SpeechCallback = (transcript: string) => void;
type ErrorCallback = (error: string) => void;

interface SpeechRecognitionHandle {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
}

export function createSpeechRecognition(
  onResult: SpeechCallback,
  onError?: ErrorCallback,
): SpeechRecognitionHandle {
  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return { start: () => {}, stop: () => {}, isSupported: false };
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    onResult(transcript);
  };

  recognition.onerror = (event: any) => {
    onError?.(event.error);
  };

  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
    isSupported: true,
  };
}
