import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

interface EventCardProps {
  toolName?: string;
  result: any;
  state: string;
  onStopTimer?: (eventId: string) => void;
}

const typeConfig: Record<string, { icon: string; label: string }> = {
  breast_start: { icon: "🤱", label: "Started breastfeeding" },
  breast_end: { icon: "🤱", label: "Ended breastfeeding" },
  bottle: { icon: "🍼", label: "Bottle" },
  pumping: { icon: "🫙", label: "Pumping" },
  solids: { icon: "🥣", label: "Solids" },
  diaper_pee: { icon: "💧", label: "Pee" },
  diaper_poop: { icon: "💩", label: "Poop" },
  sleep: { icon: "😴", label: "Sleep" },
  medicine: { icon: "💊", label: "Medicine" },
  temperature: { icon: "🌡️", label: "Temperature" },
  growth: { icon: "📏", label: "Growth" },
  activity: { icon: "🎯", label: "Activity" },
};

export function EventCard({
  result,
  state,
  onStopTimer,
}: EventCardProps) {
  if (state !== "output-available" || !result) {
    return (
      <div className="text-sm text-muted-foreground italic py-1">Logging...</div>
    );
  }

  const eventType = result.type as string;
  const config = typeConfig[eventType] || {
    icon: "📝",
    label: eventType,
  };

  // Active sleep timer
  if (eventType === "sleep" && result.active) {
    const startStr = new Date(result.startTime).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    return (
      <Card size="sm" className="flex-row items-center gap-2 px-4 py-3 my-1">
        <span>{config.icon}</span>
        <span className="text-sm font-medium">
          Sleep started at {startStr}
        </span>
        {onStopTimer && (
          <Button
            onClick={() => onStopTimer(result.id)}
            variant="secondary"
            size="xs"
            className="ml-auto rounded-full"
          >
            Wake
          </Button>
        )}
      </Card>
    );
  }

  // Simple event card
  return (
    <Card size="sm" className="flex-row items-center gap-2 px-4 py-3 my-1">
      <span>{config.icon}</span>
      <span className="text-sm font-medium">{config.label}</span>
      <span className="text-xs text-muted-foreground ml-auto">
        {getDetail(result)}
      </span>
    </Card>
  );
}

function getDetail(result: any): string {
  const parts: string[] = [];
  if (result.side) parts.push(result.side);
  if (result.amount !== undefined) {
    parts.push(`${result.amount}${result.unit || ""}`);
  }
  if (result.durationMinutes) parts.push(`${result.durationMinutes}min`);
  if (result.totalMinutes) parts.push(`${result.totalMinutes}min total`);
  if (result.food) parts.push(result.food);
  if (result.name) parts.push(result.name);
  if (result.activityType) parts.push(result.activityType);
  if (result.value !== undefined) {
    parts.push(`${result.value}°${result.unit || "F"}`);
  }
  return parts.join(" · ");
}
