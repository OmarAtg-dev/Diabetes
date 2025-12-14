import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    role: v.union(v.literal("doctor"), v.literal("patient")),
    createdAt: v.number(),
    displayName: v.optional(v.string()),
  }).index("by_clerkUserId", ["clerkUserId"]),

  patients: defineTable({
    doctorClerkUserId: v.string(),
    name: v.string(),
    createdAt: v.number(),

    // Set after patient claims an invite code.
    patientClerkUserId: v.optional(v.string()),

    // Short code doctors share with patients.
    inviteCode: v.string(),
  })
    .index("by_doctor", ["doctorClerkUserId", "createdAt"])
    .index("by_inviteCode", ["inviteCode"])
    .index("by_patientClerkUserId", ["patientClerkUserId"]),

  entries: defineTable({
    patientId: v.id("patients"),
    doctorClerkUserId: v.string(),
    createdByClerkUserId: v.string(),

    createdAt: v.number(),
    measuredAt: v.number(),
    glucoseMgDl: v.number(),
    notes: v.optional(v.string()),

    scanStorageId: v.id("_storage"),

    validatedAt: v.optional(v.number()),
    validatedByClerkUserId: v.optional(v.string()),
  })
    .index("by_patient", ["patientId", "createdAt"])
    .index("by_doctor", ["doctorClerkUserId", "createdAt"]),
});
