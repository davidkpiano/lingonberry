import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let q;
    if (args.type) {
      q = ctx.db
        .query("events")
        .withIndex("by_type_and_time", (q) => q.eq("type", args.type as any))
        .order("desc");
    } else {
      q = ctx.db.query("events").withIndex("by_time").order("desc");
    }
    const events = await q.take(200);
    return events.filter((e) => !e.deletedAt);
  },
});

export const get = query({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    event: v.any(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const event = {
      ...args.event,
      createdAt: now,
      time: args.event.time ?? now,
    };
    return await ctx.db.insert("events", event);
  },
});

export const update = mutation({
  args: {
    id: v.id("events"),
    fields: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.fields);
  },
});

export const softDelete = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { deletedAt: Date.now() });
  },
});

export const getRecent = query({
  args: { count: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const count = args.count ?? 20;
    const events = await ctx.db
      .query("events")
      .withIndex("by_time")
      .order("desc")
      .take(count);
    return events.filter((e) => !e.deletedAt);
  },
});

// Update breast side and also update the next matching end/start event
export const updateBreastSide = mutation({
  args: {
    id: v.id("events"),
    newSide: v.union(v.literal("left"), v.literal("right")),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.id);
    if (!event || (event.type !== "breast_start" && event.type !== "breast_end")) return;

    const oldSide = (event as any).side;
    if (oldSide === args.newSide) return;

    // Update this event
    await ctx.db.patch(args.id, { side: args.newSide });

    // Find the next matching event (breast_start -> breast_end, or vice versa)
    const matchType = event.type === "breast_start" ? "breast_end" : "breast_start";
    const candidates = await ctx.db
      .query("events")
      .withIndex("by_time")
      .order("asc")
      .filter((q) =>
        q.and(
          q.gt(q.field("time"), event.time),
          q.eq(q.field("type"), matchType),
          q.eq(q.field("deletedAt"), undefined),
        ),
      )
      .take(5);

    // Find the first one with the same old side
    const match = candidates.find((e: any) => e.side === oldSide);
    if (match) {
      await ctx.db.patch(match._id, { side: args.newSide });
    }
  },
});

// Return recent breast_start/breast_end events (last 3 hours, chronological)
export const getRecentBreastEvents = query({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - 3 * 60 * 60 * 1000;
    const events = await ctx.db
      .query("events")
      .withIndex("by_time")
      .order("desc")
      .take(200);

    return events
      .filter(
        (e) =>
          !e.deletedAt &&
          (e.type === "breast_start" || e.type === "breast_end") &&
          e.time >= cutoff,
      )
      .reverse(); // chronological
  },
});
