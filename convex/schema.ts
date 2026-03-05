import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const commonFields = {
  time: v.number(),
  createdAt: v.number(),
  deletedAt: v.optional(v.number()),
  notes: v.optional(v.string()),
};

export default defineSchema({
  events: defineTable(
    v.union(
      v.object({
        ...commonFields,
        type: v.literal("breast_start"),
        side: v.union(v.literal("left"), v.literal("right")),
      }),
      v.object({
        ...commonFields,
        type: v.literal("breast_end"),
        side: v.union(v.literal("left"), v.literal("right")),
      }),
      v.object({
        ...commonFields,
        type: v.literal("bottle"),
        amount: v.optional(v.number()),
        unit: v.optional(v.union(v.literal("ml"), v.literal("oz"))),
        bottleType: v.optional(
          v.union(
            v.literal("formula"),
            v.literal("breastmilk"),
            v.literal("mixed"),
          ),
        ),
      }),
      v.object({
        ...commonFields,
        type: v.literal("pumping"),
        amount: v.optional(v.number()),
        side: v.optional(
          v.union(v.literal("left"), v.literal("right"), v.literal("both")),
        ),
        duration: v.optional(v.number()),
      }),
      v.object({
        ...commonFields,
        type: v.literal("solids"),
        food: v.string(),
      }),
      v.object({
        ...commonFields,
        type: v.literal("diaper_pee"),
        amount: v.optional(
          v.union(v.literal("light"), v.literal("normal"), v.literal("heavy")),
        ),
      }),
      v.object({
        ...commonFields,
        type: v.literal("diaper_poop"),
        color: v.optional(v.string()),
        consistency: v.optional(v.string()),
      }),
      v.object({
        ...commonFields,
        type: v.literal("sleep"),
        startTime: v.number(),
        endTime: v.optional(v.number()),
        sleepType: v.optional(v.union(v.literal("nap"), v.literal("night"))),
      }),
      v.object({
        ...commonFields,
        type: v.literal("medicine"),
        name: v.string(),
        dosage: v.optional(v.string()),
      }),
      v.object({
        ...commonFields,
        type: v.literal("temperature"),
        value: v.number(),
        unit: v.optional(v.union(v.literal("F"), v.literal("C"))),
      }),
      v.object({
        ...commonFields,
        type: v.literal("growth"),
        weight: v.optional(v.number()),
        height: v.optional(v.number()),
        headCircumference: v.optional(v.number()),
      }),
      v.object({
        ...commonFields,
        type: v.literal("activity"),
        activityType: v.string(),
        duration: v.optional(v.number()),
      }),
    ),
  )
    .index("by_time", ["time"])
    .index("by_type_and_time", ["type", "time"]),
});
