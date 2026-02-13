import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

const ONLINE_THRESHOLD = 60000; // 1 minute

export const getOnline = query({
  handler: async (ctx) => {
    const now = Date.now();
    const users = await ctx.db
      .query("users")
      .withIndex("by_lastSeen")
      .filter((q) => q.gte(q.field("lastSeen"), now - ONLINE_THRESHOLD))
      .collect();
    return users;
  },
});

export const updateLastSeen = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    // Check if user already exists
    const existingUsers = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("name"), args.name))
      .collect();
    
    if (existingUsers.length > 0) {
      // Update existing user
      await ctx.db.patch(existingUsers[0]._id, {
        lastSeen: now,
      });
      return existingUsers[0]._id;
    } else {
      // Create new user
      const userId = await ctx.db.insert("users", {
        name: args.name,
        lastSeen: now,
      });
      return userId;
    }
  },
});
