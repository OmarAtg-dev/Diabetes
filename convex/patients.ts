import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { randomInviteCode, requireClerkUserId, requireRole } from "./lib/auth";

export const doctorListPatients = query({
  args: {},
  handler: async (ctx) => {
    const doctor = await requireRole(ctx, "doctor");
    return await ctx.db
      .query("patients")
      .withIndex("by_doctor", (q) => q.eq("doctorClerkUserId", doctor.clerkUserId))
      .order("desc")
      .take(100);
  },
});

export const doctorCreatePatient = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const doctorClerkUserId = await requireClerkUserId(ctx);

    // Enforce doctor role.
    const doctorRow = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", doctorClerkUserId))
      .unique();
    if (!doctorRow || doctorRow.role !== "doctor") throw new Error("Forbidden");

    // Generate a unique invite code.
    let inviteCode = randomInviteCode();
    for (let i = 0; i < 5; i++) {
      const existing = await ctx.db
        .query("patients")
        .withIndex("by_inviteCode", (q) => q.eq("inviteCode", inviteCode))
        .unique();
      if (!existing) break;
      inviteCode = randomInviteCode();
    }

    const _id = await ctx.db.insert("patients", {
      doctorClerkUserId,
      name: args.name.trim(),
      createdAt: Date.now(),
      inviteCode,
    });

    return await ctx.db.get(_id);
  },
});

export const patientGetMyPatient = query({
  args: {},
  handler: async (ctx) => {
    const clerkUserId = await requireClerkUserId(ctx);

    const me = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();

    if (!me || me.role !== "patient") throw new Error("Forbidden");

    return await ctx.db
      .query("patients")
      .withIndex("by_patientClerkUserId", (q) => q.eq("patientClerkUserId", clerkUserId))
      .unique();
  },
});
