import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Minus, Plus, X } from "lucide-react";

interface BottleWidgetProps {
  onDone: (detail: string) => void;
  onCancel: () => void;
}

export function BottleWidget({ onDone, onCancel }: BottleWidgetProps) {
  const [amount, setAmount] = useState(1);
  const createEvent = useMutation(api.events.create);

  const increment = () => setAmount((a) => Math.round((a + 0.25) * 100) / 100);
  const decrement = () =>
    setAmount((a) => Math.max(0.25, Math.round((a - 0.25) * 100) / 100));

  const handleSave = async () => {
    await createEvent({
      event: {
        type: "bottle",
        amount,
        unit: "oz",
        bottleType: "breastmilk",
        time: Date.now(),
      },
    });
    onDone(`${amount} oz`);
  };

  return (
    <div className="px-4 pb-2">
      <Card size="sm" className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <span>🍼</span>
          <span className="text-sm font-medium">Bottle</span>
          <Button
            onClick={onCancel}
            variant="ghost"
            size="icon-xs"
            className="ml-auto rounded-full text-muted-foreground"
          >
            <X className="size-3.5" />
          </Button>
        </div>
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={decrement}
            variant="outline"
            size="icon"
            className="rounded-full"
          >
            <Minus className="size-4" />
          </Button>
          <span className="text-2xl font-semibold tabular-nums w-28 text-center">
            {amount} oz
          </span>
          <Button
            onClick={increment}
            variant="outline"
            size="icon"
            className="rounded-full"
          >
            <Plus className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center mt-3">
          <Button
            onClick={handleSave}
            size="sm"
            className="rounded-full"
          >
            Log Bottle
          </Button>
        </div>
      </Card>
    </div>
  );
}
