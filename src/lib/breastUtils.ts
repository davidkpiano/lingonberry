export interface BreastEvent {
  type: "breast_start" | "breast_end";
  side: "left" | "right";
  time: number;
}

export interface BreastState {
  activeSide: "left" | "right" | null;
  leftMs: number;
  rightMs: number;
  isFeeding: boolean;
}

/** Extract the current feeding's events (events separated by <30min gaps). */
export function getCurrentFeedingEvents(
  allEvents: BreastEvent[],
): BreastEvent[] {
  if (allEvents.length === 0) return [];
  // allEvents must be chronological
  const result: BreastEvent[] = [allEvents[allEvents.length - 1]];
  for (let i = allEvents.length - 2; i >= 0; i--) {
    const gap = allEvents[i + 1].time - allEvents[i].time;
    if (gap > 30 * 60 * 1000) break;
    result.unshift(allEvents[i]);
  }
  return result;
}

/** Compute active side and per-side durations from chronological breast events. */
export function computeBreastState(
  events: BreastEvent[],
  now: number,
): BreastState {
  if (events.length === 0)
    return { activeSide: null, leftMs: 0, rightMs: 0, isFeeding: false };

  let leftMs = 0;
  let rightMs = 0;
  let currentSide: "left" | "right" | null = null;
  let currentStart: number | null = null;

  for (const e of events) {
    if (e.type === "breast_start") {
      // End previous side if active
      if (currentSide !== null && currentStart !== null) {
        const dur = e.time - currentStart;
        if (currentSide === "left") leftMs += dur;
        else rightMs += dur;
      }
      currentSide = e.side;
      currentStart = e.time;
    } else {
      // breast_end
      if (currentSide !== null && currentStart !== null) {
        const dur = e.time - currentStart;
        if (currentSide === "left") leftMs += dur;
        else rightMs += dur;
      }
      currentSide = null;
      currentStart = null;
    }
  }

  // If still active, add elapsed until now
  if (currentSide !== null && currentStart !== null) {
    const dur = now - currentStart;
    if (currentSide === "left") leftMs += dur;
    else rightMs += dur;
  }

  return {
    activeSide: currentSide,
    leftMs,
    rightMs,
    isFeeding: true,
  };
}
