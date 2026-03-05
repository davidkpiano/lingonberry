import { Card } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";

const cardConfig: Record<string, { icon: string; label: string; badgeVariant: string }> = {
  breast_start: {
    icon: "\u{1F931}",
    label: "Breastfeeding",
    badgeVariant: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
  },
  breast_end: {
    icon: "\u{1F931}",
    label: "Breastfeeding",
    badgeVariant: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  bottle: {
    icon: "\u{1F37C}",
    label: "Bottle",
    badgeVariant: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  diaper_pee: {
    icon: "\u{1F4A7}",
    label: "Pee",
    badgeVariant: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  },
  diaper_poop: {
    icon: "\u{1F4A9}",
    label: "Poop",
    badgeVariant: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  },
};

export function QuickActionCard({
  actionType,
  detail,
}: {
  actionType: string;
  detail?: string;
}) {
  const config = cardConfig[actionType] || {
    icon: "\u{2705}",
    label: actionType,
    badgeVariant: "bg-muted text-muted-foreground",
  };

  return (
    <Card size="sm" className="flex-row items-center gap-2 px-4 py-3">
      <span className="text-base">{config.icon}</span>
      <span className="text-sm font-medium">{config.label}</span>
      <Badge variant="secondary" className={`ml-auto border-0 ${config.badgeVariant}`}>
        {detail || "Logged"}
      </Badge>
    </Card>
  );
}
