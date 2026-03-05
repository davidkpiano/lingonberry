import { Button } from "~/components/ui/button";

export type FilterMode = "all" | "milk" | "diaper";

const milkTypes = new Set([
  "breast_start",
  "breast_end",
  "bottle",
  "pumping",
]);

const diaperTypes = new Set(["diaper_pee", "diaper_poop"]);

export function getFilteredTypes(mode: FilterMode): Set<string> | null {
  if (mode === "milk") return milkTypes;
  if (mode === "diaper") return diaperTypes;
  return null; // all
}

interface FilterPillsProps {
  active: FilterMode;
  onChange: (mode: FilterMode) => void;
}

const filters: { mode: FilterMode; label: string }[] = [
  { mode: "all", label: "All" },
  { mode: "milk", label: "Milk" },
  { mode: "diaper", label: "Diaper" },
];

export function FilterPills({ active, onChange }: FilterPillsProps) {
  return (
    <div className="flex gap-2 px-4 py-3">
      {filters.map(({ mode, label }) => (
        <Button
          key={mode}
          onClick={() => onChange(mode)}
          variant="secondary"
          size="xs"
          className={`rounded-full border-0 ${
            active === mode
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
