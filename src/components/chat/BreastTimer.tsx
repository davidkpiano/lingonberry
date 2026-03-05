import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
  computeBreastState,
  getCurrentFeedingEvents,
  type BreastEvent,
} from "~/lib/breastUtils";

export function BreastTimer() {
  const rawEvents = useQuery(api.events.getRecentBreastEvents);
  const createEvent = useMutation(api.events.create);
  const [now, setNow] = useState(Date.now());

  const feedingEvents = getCurrentFeedingEvents(
    (rawEvents ?? []) as BreastEvent[],
  );
  const state = computeBreastState(feedingEvents, now);

  // Tick every second while feeding is active
  useEffect(() => {
    if (!state.activeSide) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [state.activeSide]);

  const handleTapSide = useCallback(
    async (side: "left" | "right") => {
      if (state.activeSide === side) {
        // Pause this side
        await createEvent({
          event: { type: "breast_end", side, time: Date.now() },
        });
      } else {
        // Start this side (implicitly ends other via computation)
        await createEvent({
          event: { type: "breast_start", side, time: Date.now() },
        });
      }
    },
    [state.activeSide, createEvent],
  );

  if (!state.activeSide) return null;

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const maxMs = 20 * 60 * 1000;

  return (
    <div className="px-4 pb-2">
    <Card size="sm" className="p-4">
      <div className="flex items-center gap-2 mb-3 px-0">
        <span>🤱</span>
        <span className="text-sm font-medium">Breastfeeding</span>
        <Badge
          variant="secondary"
          className="border-0 bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400"
        >
          {state.activeSide === "left" ? "L" : "R"} active
        </Badge>
      </div>

      <div className="flex justify-center gap-8 items-center">
        <TimerCircle
          label="L"
          ms={state.leftMs}
          active={state.activeSide === "left"}
          radius={radius}
          circumference={circumference}
          maxMs={maxMs}
          onTap={() => handleTapSide("left")}
        />
        <TimerCircle
          label="R"
          ms={state.rightMs}
          active={state.activeSide === "right"}
          radius={radius}
          circumference={circumference}
          maxMs={maxMs}
          onTap={() => handleTapSide("right")}
        />
      </div>

      <div className="flex justify-center mt-3">
        <Button
          onClick={() => handleTapSide(state.activeSide!)}
          size="sm"
          className="rounded-full bg-pink-600 hover:bg-pink-700 text-white"
        >
          End Feeding
        </Button>
      </div>
    </Card>
    </div>
  );
}

function TimerCircle({
  label,
  ms,
  active,
  radius,
  circumference,
  maxMs,
  onTap,
}: {
  label: string;
  ms: number;
  active: boolean;
  radius: number;
  circumference: number;
  maxMs: number;
  onTap: () => void;
}) {
  const size = (radius + 6) * 2;
  const progress = Math.min(ms / maxMs, 1);
  const strokeDashoffset = circumference * (1 - progress);
  const hasTime = ms > 0;

  return (
    <button
      onClick={onTap}
      className="relative flex flex-col items-center focus:outline-none active:scale-95 transition-transform"
    >
      <span
        className={`text-xs font-bold mb-1 ${active ? "text-pink-600 dark:text-pink-400" : hasTime ? "text-foreground" : "text-muted-foreground"}`}
      >
        {label}
      </span>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          className="text-muted/80"
        />
        {hasTime && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={5}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`transition-all duration-1000 ${active ? "text-pink-500" : "text-pink-300 dark:text-pink-700"}`}
          />
        )}
      </svg>
      <span
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[-25%] font-mono font-semibold ${active ? "text-pink-700 dark:text-pink-300 text-base" : hasTime ? "text-foreground text-sm" : "text-muted-foreground text-xs"}`}
      >
        {hasTime ? formatMs(ms) : "Start"}
      </span>
    </button>
  );
}

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}
