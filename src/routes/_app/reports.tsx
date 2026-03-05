import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { EventList } from "../../components/reports/EventList";

export const Route = createFileRoute("/_app/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full text-gray-400">
          Loading...
        </div>
      }
    >
      <EventList />
    </Suspense>
  );
}
