import { useChat } from "@ai-sdk/react";
import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Send } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { QuickActions } from "./QuickActions";
import { VoiceInput } from "./VoiceInput";
import { EventCard } from "./EventCard";
import { QuickActionCard } from "./QuickActionCard";
import { BreastTimer } from "./BreastTimer";
import { BottleWidget } from "./BottleWidget";
import {
  computeBreastState,
  getCurrentFeedingEvents,
  type BreastEvent,
} from "~/lib/breastUtils";

interface LocalMessage {
  id: string;
  time: number;
  type: "quick_action";
  actionType: string;
  detail?: string;
}

export function ChatInterface() {
  const { messages, sendMessage, status } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);
  const [showBottle, setShowBottle] = useState(false);
  const isStreaming = status === "streaming" || status === "submitted";

  // Reactive breast state from Convex
  const rawBreastEvents = useQuery(api.events.getRecentBreastEvents);
  const feedingEvents = getCurrentFeedingEvents(
    (rawBreastEvents ?? []) as BreastEvent[],
  );
  const breastState = computeBreastState(feedingEvents, Date.now());

  // Recent events for "ago" labels
  const recentEvents = useQuery(api.events.getRecent, { count: 50 });
  const lastEventTimes = useMemo(() => {
    const times: Record<string, number> = {};
    if (!recentEvents) return times;
    for (const e of recentEvents) {
      // For breast, track per-side
      if (e.type === "breast_start" && "side" in e) {
        const key = `breast_start_${e.side}`;
        if (!times[key]) times[key] = e.time;
      } else if (!times[e.type]) {
        times[e.type] = e.time;
      }
    }
    return times;
  }, [recentEvents]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, localMessages]);

  const addLocalMessage = useCallback(
    (actionType: string, detail?: string) => {
      setLocalMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}-${Math.random()}`,
          time: Date.now(),
          type: "quick_action",
          actionType,
          detail,
        },
      ]);
    },
    [],
  );

  const submit = useCallback(
    (text?: string) => {
      const msg = text || input;
      if (!msg.trim()) return;
      sendMessage({ text: msg });
      setInput("");
    },
    [input, sendMessage],
  );

  const handleStopTimer = useCallback(
    (eventId: string) => {
      sendMessage({ text: `Stop timer ${eventId}` });
    },
    [sendMessage],
  );

  const handleVoiceTranscript = useCallback(
    (text: string) => {
      sendMessage({ text });
    },
    [sendMessage],
  );

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && localMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm gap-2">
            <span className="text-4xl">🫐</span>
            <p>Hi! I'm Lingonberry.</p>
            <p>Tell me what baby did, or tap a quick action below.</p>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`mb-3 ${message.role === "user" ? "flex justify-end" : ""}`}
          >
            {message.role === "user" ? (
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-4 py-2 max-w-[80%] text-sm">
                {message.parts
                  ?.filter((p) => p.type === "text")
                  .map((p, i) => (
                    <span key={i}>{(p as any).text}</span>
                  ))}
              </div>
            ) : (
              <div className="max-w-[90%]">
                {message.parts?.map((part, i) => {
                  if (part.type === "text" && (part as any).text) {
                    return (
                      <div
                        key={i}
                        className="bg-card text-card-foreground rounded-2xl rounded-bl-sm px-4 py-2 text-sm ring-1 ring-border"
                      >
                        {(part as any).text}
                      </div>
                    );
                  }
                  if (part.type.startsWith("tool-")) {
                    const toolPart = part as any;
                    return (
                      <EventCard
                        key={i}
                        toolName={part.type}
                        result={toolPart.output}
                        state={toolPart.state}
                        onStopTimer={handleStopTimer}
                      />
                    );
                  }
                  return null;
                })}
              </div>
            )}
          </div>
        ))}
        {localMessages.map((msg) => (
          <div key={msg.id} className="mb-3">
            <QuickActionCard actionType={msg.actionType} detail={msg.detail} />
          </div>
        ))}
        {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-1 py-2 px-1">
            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" />
            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0.1s]" />
            <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0.2s]" />
          </div>
        )}
      </div>

      {/* Breast Timer (reactive, self-managing visibility) */}
      <BreastTimer />

      {/* Bottle Widget */}
      {showBottle && (
        <BottleWidget
          onDone={(detail) => {
            setShowBottle(false);
            addLocalMessage("bottle", detail);
          }}
          onCancel={() => setShowBottle(false)}
        />
      )}

      {/* Quick Actions */}
      <QuickActions
        disabled={isStreaming}
        activeSide={breastState.activeSide}
        isFeeding={breastState.isFeeding}
        lastEventTimes={lastEventTimes}
        onQuickAction={addLocalMessage}
        onBottle={() => setShowBottle(true)}
      />

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-center gap-2 px-4 pb-4 pt-2"
      >
        <VoiceInput onTranscript={handleVoiceTranscript} />
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Log feeding, diaper, sleep..."
          className="flex-1 h-10"
          disabled={isStreaming}
        />
        <Button
          type="submit"
          disabled={isStreaming || !input.trim()}
          size="icon"
          className="rounded-full shrink-0"
        >
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
