import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "~/components/ui/button";

interface QuickActionsProps {
  disabled?: boolean;
  activeSide: "left" | "right" | null;
  isFeeding: boolean;
  lastEventTimes: Record<string, number>;
  onQuickAction?: (actionType: string, detail?: string) => void;
  onBottle?: () => void;
}

function formatAgo(time: number | undefined): string | null {
  if (!time) return null;
  const mins = Math.floor((Date.now() - time) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = mins / 60;
  if (hrs < 24) return `${hrs.toFixed(1).replace(/\.0$/, "")}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function QuickActions({
  disabled,
  activeSide,
  isFeeding,
  lastEventTimes,
  onQuickAction,
  onBottle,
}: QuickActionsProps) {
  const createEvent = useMutation(api.events.create);

  const handleBreast = async (side: "left" | "right") => {
    if (activeSide === side) {
      await createEvent({
        event: { type: "breast_end", side, time: Date.now() },
      });
      onQuickAction?.("breast_end", `Ended ${side} side`);
    } else {
      await createEvent({
        event: { type: "breast_start", side, time: Date.now() },
      });
      onQuickAction?.("breast_start", `Started ${side} side`);
    }
  };

  const handlePee = async () => {
    await createEvent({
      event: { type: "diaper_pee", time: Date.now() },
    });
    onQuickAction?.("diaper_pee");
  };

  const handlePoop = async () => {
    await createEvent({
      event: { type: "diaper_poop", time: Date.now() },
    });
    onQuickAction?.("diaper_poop");
  };

  const leftAgo = formatAgo(lastEventTimes["breast_start_left"]);
  const rightAgo = formatAgo(lastEventTimes["breast_start_right"]);
  const bottleAgo = formatAgo(lastEventTimes["bottle"]);
  const peeAgo = formatAgo(lastEventTimes["diaper_pee"]);
  const poopAgo = formatAgo(lastEventTimes["diaper_poop"]);

  const actions = isFeeding
    ? [
        {
          label: activeSide === "left" ? "End L" : "Start L",
          ago: leftAgo,
          handler: () => handleBreast("left"),
          className:
            activeSide === "left"
              ? "bg-pink-500 hover:bg-pink-600 text-white"
              : "bg-pink-100 text-pink-700 hover:bg-pink-200 dark:bg-pink-900/30 dark:text-pink-300 dark:hover:bg-pink-900/50",
        },
        {
          label: activeSide === "right" ? "End R" : "Start R",
          ago: rightAgo,
          handler: () => handleBreast("right"),
          className:
            activeSide === "right"
              ? "bg-rose-500 hover:bg-rose-600 text-white"
              : "bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/50",
        },
        {
          label: "Bottle",
          ago: bottleAgo,
          handler: () => onBottle?.(),
          className:
            "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50",
        },
        {
          label: "Pee",
          ago: peeAgo,
          handler: handlePee,
          className:
            "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50",
        },
        {
          label: "Poop",
          ago: poopAgo,
          handler: handlePoop,
          className:
            "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/50",
        },
      ]
    : [
        {
          label: "L Boob",
          ago: leftAgo,
          handler: () => handleBreast("left"),
          className:
            "bg-pink-100 text-pink-700 hover:bg-pink-200 dark:bg-pink-900/30 dark:text-pink-300 dark:hover:bg-pink-900/50",
        },
        {
          label: "R Boob",
          ago: rightAgo,
          handler: () => handleBreast("right"),
          className:
            "bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/50",
        },
        {
          label: "Bottle",
          ago: bottleAgo,
          handler: () => onBottle?.(),
          className:
            "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50",
        },
        {
          label: "Pee",
          ago: peeAgo,
          handler: handlePee,
          className:
            "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50",
        },
        {
          label: "Poop",
          ago: poopAgo,
          handler: handlePoop,
          className:
            "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/50",
        },
      ];

  return (
    <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-hide">
      {actions.map((action) => (
        <Button
          key={action.label}
          onClick={action.handler}
          disabled={disabled}
          variant="secondary"
          className={`shrink-0 rounded-2xl border-0 h-auto py-2 px-4 flex-col gap-0 ${action.className}`}
        >
          <span className="text-sm font-medium leading-tight">{action.label}</span>
          {action.ago && (
            <span className="text-[10px] opacity-60 leading-tight">{action.ago}</span>
          )}
        </Button>
      ))}
    </div>
  );
}
