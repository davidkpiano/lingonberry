import { createFileRoute } from "@tanstack/react-router";
import { ChatInterface } from "../../components/chat/ChatInterface";

export const Route = createFileRoute("/_app/chat")({
  component: ChatPage,
});

function ChatPage() {
  return <ChatInterface />;
}
