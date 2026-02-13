import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getAll = query({
  handler: async (ctx) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_timestamp")
      .order("asc")
      .take(100);
    return messages;
  },
});

export const send = mutation({
  args: {
    userName: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const messageId = await ctx.db.insert("messages", {
      userName: args.userName,
      content: args.content,
      timestamp: Date.now(),
    });
    return messageId;
  },
});
