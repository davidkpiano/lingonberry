import { tool } from "ai";
import { z } from "zod";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

function getConvex() {
  const url = (import.meta as any).env.VITE_CONVEX_URL as string;
  return new ConvexHttpClient(url);
}

function resolveTime(minutesAgo?: number): number {
  return minutesAgo ? Date.now() - minutesAgo * 60 * 1000 : Date.now();
}

const minutesAgoParam = z
  .number()
  .optional()
  .describe(
    "How many minutes ago this happened. 0 or omit for right now. e.g. '5 min ago' = 5, 'half hour ago' = 30",
  );

export const tools = {
  startBreastfeeding: tool({
    description:
      "Start breastfeeding on a side. Creates a breast_start event. Starting one side implicitly ends the other (computed client-side).",
    inputSchema: z.object({
      side: z.enum(["left", "right"]).describe("Which breast side"),
      minutesAgo: minutesAgoParam,
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "breast_start" as const,
          side: args.side,
          time: resolveTime(args.minutesAgo),
        },
      });
      return { id, type: "breast_start", side: args.side };
    },
  }),

  endBreastfeeding: tool({
    description:
      "End/pause breastfeeding on a side. Creates a breast_end event.",
    inputSchema: z.object({
      side: z.enum(["left", "right"]).describe("Which side to end"),
      minutesAgo: minutesAgoParam,
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "breast_end" as const,
          side: args.side,
          time: resolveTime(args.minutesAgo),
        },
      });
      return { id, type: "breast_end", side: args.side };
    },
  }),

  logBottle: tool({
    description: "Log a bottle feeding event.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      amount: z.number().optional().describe("Amount in ml or oz"),
      unit: z.enum(["ml", "oz"]).optional().default("oz"),
      bottleType: z
        .enum(["formula", "breastmilk", "mixed"])
        .optional()
        .default("breastmilk"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "bottle" as const,
          amount: args.amount,
          unit: args.unit,
          bottleType: args.bottleType,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "bottle", amount: args.amount, unit: args.unit };
    },
  }),

  logPumping: tool({
    description: "Log a pumping session.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      amount: z.number().optional().describe("Amount pumped in oz or ml"),
      side: z.enum(["left", "right", "both"]).optional(),
      duration: z.number().optional().describe("Duration in minutes"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "pumping" as const,
          amount: args.amount,
          side: args.side,
          duration: args.duration ? args.duration * 60 * 1000 : undefined,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "pumping", amount: args.amount };
    },
  }),

  logSolids: tool({
    description: "Log solid food feeding.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      food: z.string().describe("Description of food eaten"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "solids" as const,
          food: args.food,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "solids", food: args.food };
    },
  }),

  logDiaperPee: tool({
    description:
      "Log a pee/wet diaper. Use when user says pee, wet, wee, etc.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      amount: z.enum(["light", "normal", "heavy"]).optional(),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "diaper_pee" as const,
          amount: args.amount,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "diaper_pee", amount: args.amount };
    },
  }),

  logDiaperPoop: tool({
    description:
      "Log a poop diaper. Use when user says poop, poo, dirty diaper, etc.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      color: z.string().optional(),
      consistency: z.string().optional(),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "diaper_poop" as const,
          color: args.color,
          consistency: args.consistency,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "diaper_poop" };
    },
  }),

  logSleep: tool({
    description:
      "Log a sleep event. Use when user says nap, sleep, went down, etc.",
    inputSchema: z.object({
      startedMinutesAgo: z
        .number()
        .optional()
        .describe("How many minutes ago sleep started. 0 or omit for now."),
      endedMinutesAgo: z
        .number()
        .optional()
        .describe("How many minutes ago they woke up, if known."),
      sleepType: z.enum(["nap", "night"]).optional(),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const startTime = resolveTime(args.startedMinutesAgo);
      const endTime = args.endedMinutesAgo !== undefined
        ? resolveTime(args.endedMinutesAgo)
        : undefined;
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "sleep" as const,
          startTime,
          endTime,
          sleepType: args.sleepType,
          time: startTime,
          notes: args.notes,
        },
      });
      return {
        id,
        type: "sleep",
        startTime,
        endTime,
        active: !endTime,
      };
    },
  }),

  logMedicine: tool({
    description: "Log medicine administration.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      name: z.string().describe("Medicine name"),
      dosage: z.string().optional().describe("Dosage amount"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "medicine" as const,
          name: args.name,
          dosage: args.dosage,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "medicine", name: args.name };
    },
  }),

  logTemperature: tool({
    description: "Log a temperature reading.",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      value: z.number().describe("Temperature value"),
      unit: z.enum(["F", "C"]).optional().default("F"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "temperature" as const,
          value: args.value,
          unit: args.unit,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return {
        id,
        type: "temperature",
        value: args.value,
        unit: args.unit,
      };
    },
  }),

  logGrowth: tool({
    description:
      "Log growth measurements (weight, height, head circumference).",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      weight: z.number().optional().describe("Weight in lbs"),
      height: z.number().optional().describe("Height in inches"),
      headCircumference: z
        .number()
        .optional()
        .describe("Head circumference in inches"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "growth" as const,
          weight: args.weight,
          height: args.height,
          headCircumference: args.headCircumference,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "growth" };
    },
  }),

  logActivity: tool({
    description:
      "Log an activity (tummy time, bath, outdoor play, indoor play, storytime, etc).",
    inputSchema: z.object({
      minutesAgo: minutesAgoParam,
      activityType: z.string().describe("Type of activity"),
      duration: z.number().optional().describe("Duration in minutes"),
      notes: z.string().optional(),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const id = await convex.mutation(api.events.create, {
        event: {
          type: "activity" as const,
          activityType: args.activityType,
          duration: args.duration ? args.duration * 60 * 1000 : undefined,
          time: resolveTime(args.minutesAgo),
          notes: args.notes,
        },
      });
      return { id, type: "activity", activityType: args.activityType };
    },
  }),

  stopTimer: tool({
    description:
      "Stop an active sleep timer. Sets the endTime to now.",
    inputSchema: z.object({
      eventId: z.string().describe("The event ID to stop"),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const event = await convex.query(api.events.get, {
        id: args.eventId as any,
      });
      if (!event) return { error: "Event not found" };

      const endTime = Date.now();
      const startTime =
        "startTime" in event ? (event.startTime as number) : event.time;
      const duration = endTime - startTime;

      await convex.mutation(api.events.update, {
        id: args.eventId as any,
        fields: { endTime, duration },
      });

      return {
        id: args.eventId,
        endTime,
        duration,
        durationMinutes: Math.round(duration / 60000),
      };
    },
  }),

  getRecentEvents: tool({
    description:
      "Get recent baby events for context. Use to answer questions about patterns or when the last event was.",
    inputSchema: z.object({
      count: z.number().optional().default(10),
    }),
    execute: async (args) => {
      const convex = getConvex();
      const events = await convex.query(api.events.getRecent, {
        count: args.count,
      });
      return { events };
    },
  }),

  deleteEvent: tool({
    description: "Soft-delete a baby event.",
    inputSchema: z.object({
      eventId: z.string().describe("The event ID to delete"),
    }),
    execute: async (args) => {
      const convex = getConvex();
      await convex.mutation(api.events.softDelete, {
        id: args.eventId as any,
      });
      return { deleted: true, id: args.eventId };
    },
  }),

  updateEvent: tool({
    description: "Update fields on an existing event.",
    inputSchema: z.object({
      eventId: z.string().describe("The event ID to update"),
      fields: z
        .record(z.string(), z.any())
        .describe("Fields to update on the event"),
    }),
    execute: async (args) => {
      const convex = getConvex();
      await convex.mutation(api.events.update, {
        id: args.eventId as any,
        fields: args.fields,
      });
      return { updated: true, id: args.eventId, fields: args.fields };
    },
  }),
};
