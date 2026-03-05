import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "~/components/ui/button";
import { Minus, Plus } from "lucide-react";

interface EventBottomSheetProps {
  event: any;
  onClose: () => void;
}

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
  temperature: "Temperature",
  growth: "Growth",
  activity: "Activity",
};

export function EventBottomSheet({ event, onClose }: EventBottomSheetProps) {
  const [visible, setVisible] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [currentTime, setCurrentTime] = useState(event.time);
  const softDelete = useMutation(api.events.softDelete);
  const updateEvent = useMutation(api.events.update);
  const updateBreastSide = useMutation(api.events.updateBreastSide);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 200);
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await softDelete({ id: event._id as Id<"events"> });
    handleClose();
  };

  const adjustTime = async (minutes: number) => {
    const newTime = currentTime + minutes * 60000;
    setCurrentTime(newTime);
    await updateEvent({
      id: event._id as Id<"events">,
      fields: { time: newTime },
    });
  };

  const handleSideChange = async (newSide: "left" | "right") => {
    if (event.side === newSide) return;
    await updateBreastSide({
      id: event._id as Id<"events">,
      newSide,
    });
    event.side = newSide; // optimistic update for UI
  };

  const handleAmountChange = async (newAmount: string) => {
    await updateEvent({
      id: event._id as Id<"events">,
      fields: { amount: newAmount },
    });
    event.amount = newAmount;
  };

  const time = new Date(currentTime);
  const timeStr = time.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const isBreast = event.type === "breast_start" || event.type === "breast_end";
  const isPee = event.type === "diaper_pee";
  const isPoop = event.type === "diaper_poop";

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={handleClose}
      />
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl transition-transform duration-200 pb-[env(safe-area-inset-bottom)] ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex justify-center py-2">
          <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
        </div>
        <div className="px-6 pb-6 space-y-4">
          <div>
            <h3 className="text-lg font-semibold">
              {typeLabels[event.type] || event.type}
            </h3>
            <p className="text-sm text-muted-foreground">{timeStr}</p>
          </div>

          {/* Time adjustment */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Adjust time</p>
            <div className="flex gap-2">
              <Button
                onClick={() => adjustTime(-5)}
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
              >
                <Minus className="size-3 mr-1" />5m
              </Button>
              <Button
                onClick={() => adjustTime(-1)}
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
              >
                <Minus className="size-3 mr-1" />1m
              </Button>
              <Button
                onClick={() => adjustTime(1)}
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
              >
                <Plus className="size-3 mr-1" />1m
              </Button>
              <Button
                onClick={() => adjustTime(5)}
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
              >
                <Plus className="size-3 mr-1" />5m
              </Button>
            </div>
          </div>

          {/* Breast side toggle */}
          {isBreast && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Side</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleSideChange("left")}
                  variant={event.side === "left" ? "default" : "outline"}
                  size="sm"
                  className="flex-1 rounded-xl"
                >
                  Left
                </Button>
                <Button
                  onClick={() => handleSideChange("right")}
                  variant={event.side === "right" ? "default" : "outline"}
                  size="sm"
                  className="flex-1 rounded-xl"
                >
                  Right
                </Button>
              </div>
            </div>
          )}

          {/* Pee amount */}
          {isPee && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Amount</p>
              <div className="flex gap-2">
                {(["light", "normal", "heavy"] as const).map((amt) => (
                  <Button
                    key={amt}
                    onClick={() => handleAmountChange(amt)}
                    variant={event.amount === amt ? "default" : "outline"}
                    size="sm"
                    className="flex-1 rounded-xl capitalize"
                  >
                    {amt}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Poop details */}
          {isPoop && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Consistency</p>
              <div className="flex gap-2 flex-wrap">
                {["normal", "soft", "hard", "watery", "seedy"].map((c) => (
                  <Button
                    key={c}
                    onClick={async () => {
                      await updateEvent({
                        id: event._id as Id<"events">,
                        fields: { consistency: c },
                      });
                      event.consistency = c;
                    }}
                    variant={event.consistency === c ? "default" : "outline"}
                    size="sm"
                    className="rounded-xl capitalize"
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Other details (read-only) */}
          <div className="space-y-2 text-sm">
            {event.amount !== undefined && !isPee && (
              <Detail
                label="Amount"
                value={`${event.amount}${event.unit || ""}`}
              />
            )}
            {event.duration && (
              <Detail
                label="Duration"
                value={`${Math.round(event.duration / 60000)} min`}
              />
            )}
            {event.food && <Detail label="Food" value={event.food} />}
            {event.name && <Detail label="Medicine" value={event.name} />}
            {event.dosage && <Detail label="Dosage" value={event.dosage} />}
            {event.value !== undefined && (
              <Detail
                label="Temperature"
                value={`${event.value}°${event.unit || "F"}`}
              />
            )}
            {event.activityType && (
              <Detail label="Activity" value={event.activityType} />
            )}
            {event.notes && <Detail label="Notes" value={event.notes} />}
          </div>

          {/* Delete */}
          <Button
            onClick={handleDelete}
            variant={confirmDelete ? "default" : "destructive"}
            className={`w-full rounded-xl ${confirmDelete ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}`}
          >
            {confirmDelete ? "Confirm Delete" : "Delete"}
          </Button>
        </div>
      </div>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
