import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  messages: defineTable({
    userName: v.string(),
    content: v.string(),
    timestamp: v.number(),
  })
    .index("by_timestamp", ["timestamp"]),
  
  users: defineTable({
    name: v.string(),
    lastSeen: v.number(),
  })
    .index("by_lastSeen", ["lastSeen"]),
});
