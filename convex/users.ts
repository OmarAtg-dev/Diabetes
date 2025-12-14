import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getMyUserRow, requireClerkUserId, requireRole } from "./lib/auth";

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const clerkUserId = await requireClerkUserId(ctx);
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();

    if (!user) return null;

    // If patient, attach patient record (if claimed).
    if (user.role === "patient") {
      const patient = await ctx.db
        .query("patients")
        .withIndex("by_patientClerkUserId", (q) => q.eq("patientClerkUserId", clerkUserId))
        .unique();
      return { ...user, patient };
    }

    return user;
  },
});

export const createDoctorProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const clerkUserId = await requireClerkUserId(ctx);
    const existing = await getMyUserRow(ctx);
    if (existing) return existing;

    const _id = await ctx.db.insert("users", {
      clerkUserId,
      role: "doctor",
      createdAt: Date.now(),
      displayName: args.displayName,
    });

    return await ctx.db.get(_id);
  },
});

export const createPatientProfileByInviteCode = mutation({
  args: {
    inviteCode: v.string(),
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const clerkUserId = await requireClerkUserId(ctx);

    const existing = await getMyUserRow(ctx);
    if (existing) {
      if (existing.role !== "patient") throw new Error("Already set up as doctor");
      return existing;
    }

    const patient = await ctx.db
      .query("patients")
      .withIndex("by_inviteCode", (q) => q.eq("inviteCode", args.inviteCode.trim().toUpperCase()))
      .unique();

    if (!patient) throw new Error("Invalid invite code");
    if (patient.patientClerkUserId) throw new Error("Invite code already claimed");

    await ctx.db.patch(patient._id, {
      patientClerkUserId: clerkUserId,
    });

    const _id = await ctx.db.insert("users", {
      clerkUserId,
      role: "patient",
      createdAt: Date.now(),
      displayName: args.displayName,
    });

    return await ctx.db.get(_id);
  },
});

export const requireDoctor = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireRole(ctx, "doctor");
    return { clerkUserId: user.clerkUserId, displayName: user.displayName ?? null };
  },
});

export const requirePatient = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireRole(ctx, "patient");
    return { clerkUserId: user.clerkUserId, displayName: user.displayName ?? null };
  },
});
