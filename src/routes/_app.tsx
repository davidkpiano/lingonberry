import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { MessageCircle, List } from "lucide-react";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="flex flex-col h-dvh bg-background">
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
      <nav className="flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
        <Link
          to="/chat"
          className="flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium"
          activeProps={{ className: "text-primary" }}
          inactiveProps={{ className: "text-muted-foreground" }}
        >
          <MessageCircle className="size-5" />
          <span>Chat</span>
        </Link>
        <Link
          to="/reports"
          className="flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium"
          activeProps={{ className: "text-primary" }}
          inactiveProps={{ className: "text-muted-foreground" }}
        >
          <List className="size-5" />
          <span>Reports</span>
        </Link>
      </nav>
    </div>
  );
}
