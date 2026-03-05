import { createFileRoute } from "@tanstack/react-router";
import { streamText, convertToModelMessages, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { tools } from "../../lib/tools";
import { getSystemPrompt } from "../../lib/systemPrompt";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = await request.json();
        const result = streamText({
          model: openai("gpt-4o-mini"),
          system: getSystemPrompt(),
          messages: await convertToModelMessages(messages),
          tools,
          stopWhen: stepCountIs(5),
        });
        return result.toUIMessageStreamResponse();
      },
    },
  },
});
