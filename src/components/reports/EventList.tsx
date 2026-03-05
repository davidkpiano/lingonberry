import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMutation } from "convex/react";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Code } from "lucide-react";
import { Button } from "~/components/ui/button";
import { FilterPills, getFilteredTypes, type FilterMode } from "./FilterPills";
import { EventBottomSheet } from "./EventBottomSheet";
import { SwipeRow } from "./SwipeRow";

const typeIcons: Record<string, string> = {
  breast_start: "\u{1F931}",
  breast_end: "\u{1F931}",
  bottle: "\u{1F37C}",
  pumping: "\u{1FAD9}",
  solids: "\u{1F963}",
  diaper_pee: "\u{1F4A7}",
  diaper_poop: "\u{1F4A9}",
  sleep: "\u{1F634}",
  medicine: "\u{1F48A}",
  temperature: "\u{1F321}\uFE0F",
  growth: "\u{1F4CF}",
  activity: "\u{1F3AF}",
};

const typeLabels: Record<string, string> = {
  breast_start: "Breast start",
  breast_end: "Breast end",
  bottle: "Bottle",
  pumping: "Pumping",
  solids: "Solids",
  diaper_pee: "Pee",
  diaper_poop: "Poop",
  sleep: "Sleep",
  medicine: "Medicine",
  temperature: "Temp",
  growth: "Growth",
  activity: "Activity",
};

export function EventList() {
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const softDelete = useMutation(api.events.softDelete);

  const { data: events } = useSuspenseQuery(
    convexQuery(api.events.list, {} as any),
  ) as { data: any[] };

  const filterTypes = getFilteredTypes(filterMode);
  const filteredEvents = filterTypes
    ? events.filter((e: any) => {
        if (filterTypes.has(e.type)) return true;
        // Show breast_end when milk filter is active
        if (e.type === "breast_end" && filterTypes.has("breast_start"))
          return true;
        return false;
      })
    : events;

  const handleCopyJson = async () => {
    const stripped = events.map(
      ({
        _id,
        _creationTime,
        createdAt,
        deletedAt,
        ...rest
      }: any) => rest,
    );
    await navigator.clipboard.writeText(JSON.stringify(stripped, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSwipeDelete = async (id: string) => {
    await softDelete({ id: id as Id<"events"> });
  };

  // Group by date
  const grouped = new Map<string, any[]>();
  for (const event of filteredEvents) {
    const dateKey = new Date(event.time).toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!grouped.has(dateKey)) grouped.set(dateKey, []);
    grouped.get(dateKey)!.push(event);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center border-b border-border">
        <div className="flex-1">
          <FilterPills active={filterMode} onChange={setFilterMode} />
        </div>
        <div className="pr-3">
          <Button
            onClick={handleCopyJson}
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-muted-foreground"
            title="Copy events as JSON"
          >
            <Code className="size-4" />
          </Button>
        </div>
      </div>
      {copied && (
        <div className="bg-primary/10 text-primary text-xs text-center py-1.5 font-medium">
          Copied {events.length} events as JSON
        </div>
      )}
      <div className="flex-1 overflow-y-auto">
        {filteredEvents.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-12">
            No events yet. Use the chat to log some!
          </div>
        )}
        {Array.from(grouped.entries()).map(([date, dateEvents]) => (
          <div key={date}>
            <div className="px-4 py-2 bg-muted text-xs font-semibold text-muted-foreground sticky top-0 z-10">
              {date}
            </div>
            {dateEvents.map((event: any) => (
              <SwipeRow
                key={event._id}
                onDelete={() => handleSwipeDelete(event._id)}
              >
                <button
                  onClick={() => setSelectedEvent(event)}
                  className="w-full flex items-center gap-3 px-4 py-3 border-b border-border active:bg-muted/50 text-left transition-colors"
                >
                  <span className="text-xl">
                    {typeIcons[event.type] || "\u{1F4DD}"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {typeLabels[event.type] || event.type}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {getEventSummary(event)}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(event.time).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </button>
              </SwipeRow>
            ))}
          </div>
        ))}
      </div>
      {selectedEvent && (
        <EventBottomSheet
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

function getEventSummary(event: any): string {
  if (event.type === "breast_start" || event.type === "breast_end") {
    return event.side ?? "";
  }
  const parts: string[] = [];
  if (event.side) parts.push(event.side);
  if (event.duration)
    parts.push(`${Math.round(event.duration / 60000)} min`);
  if (event.amount !== undefined)
    parts.push(`${event.amount}${event.unit || ""}`);
  if (event.food) parts.push(event.food);
  if (event.name) parts.push(event.name);
  if (event.activityType) parts.push(event.activityType);
  if (event.sleepType) parts.push(event.sleepType);
  if (event.value !== undefined)
    parts.push(`${event.value}°${event.unit || "F"}`);
  if (event.notes) parts.push(event.notes);
  return parts.join(" · ") || "\u2014";
}
