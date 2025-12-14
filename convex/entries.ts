import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireClerkUserId, requireRole } from "./lib/auth";

export const patientListMyEntries = query({
  args: {},
  handler: async (ctx) => {
    const clerkUserId = await requireClerkUserId(ctx);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (!user || user.role !== "patient") throw new Error("Forbidden");

    const patient = await ctx.db
      .query("patients")
      .withIndex("by_patientClerkUserId", (q) => q.eq("patientClerkUserId", clerkUserId))
      .unique();
    if (!patient) return [];

    const entries = await ctx.db
      .query("entries")
      .withIndex("by_patient", (q) => q.eq("patientId", patient._id))
      .order("desc")
      .take(50);

    return await Promise.all(
      entries.map(async (e) => ({
        ...e,
        scanUrl: await ctx.storage.getUrl(e.scanStorageId),
      }))
    );
  },
});

export const doctorListEntriesForPatient = query({
  args: {
    patientId: v.id("patients"),
  },
  handler: async (ctx, args) => {
    const doctor = await requireRole(ctx, "doctor");

    const patient = await ctx.db.get(args.patientId);
    if (!patient) throw new Error("Patient not found");
    if (patient.doctorClerkUserId !== doctor.clerkUserId) throw new Error("Forbidden");

    const entries = await ctx.db
      .query("entries")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .take(100);

    return await Promise.all(
      entries.map(async (e) => ({
        ...e,
        scanUrl: await ctx.storage.getUrl(e.scanStorageId),
      }))
    );
  },
});

export const patientCreateEntry = mutation({
  args: {
    measuredAt: v.number(),
    glucoseMgDl: v.number(),
    notes: v.optional(v.string()),
    scanStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const clerkUserId = await requireClerkUserId(ctx);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (!user || user.role !== "patient") throw new Error("Forbidden");

    const patient = await ctx.db
      .query("patients")
      .withIndex("by_patientClerkUserId", (q) => q.eq("patientClerkUserId", clerkUserId))
      .unique();

    if (!patient) throw new Error("Patient profile not linked");

    const _id = await ctx.db.insert("entries", {
      patientId: patient._id,
      doctorClerkUserId: patient.doctorClerkUserId,
      createdByClerkUserId: clerkUserId,
      createdAt: Date.now(),
      measuredAt: args.measuredAt,
      glucoseMgDl: args.glucoseMgDl,
      notes: args.notes?.trim() ? args.notes.trim() : undefined,
      scanStorageId: args.scanStorageId,
    });

    return await ctx.db.get(_id);
  },
});

export const doctorValidateEntry = mutation({
  args: {
    entryId: v.id("entries"),
  },
  handler: async (ctx, args) => {
    const doctor = await requireRole(ctx, "doctor");

    const entry = await ctx.db.get(args.entryId);
    if (!entry) throw new Error("Entry not found");
    if (entry.doctorClerkUserId !== doctor.clerkUserId) throw new Error("Forbidden");

    if (entry.validatedAt) return entry;

    await ctx.db.patch(args.entryId, {
      validatedAt: Date.now(),
      validatedByClerkUserId: doctor.clerkUserId,
    });

    return await ctx.db.get(args.entryId);
  },
});

export const patientDeleteEntryIfNotValidated = mutation({
  args: {
    entryId: v.id("entries"),
  },
  handler: async (ctx, args) => {
    const clerkUserId = await requireClerkUserId(ctx);

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    if (!user || user.role !== "patient") throw new Error("Forbidden");

    const entry = await ctx.db.get(args.entryId);
    if (!entry) return;
    if (entry.createdByClerkUserId !== clerkUserId) throw new Error("Forbidden");
    if (entry.validatedAt) throw new Error("Cannot modify validated entry");

    await ctx.db.delete(args.entryId);
  },
});
