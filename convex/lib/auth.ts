import type { MutationCtx, QueryCtx } from "../_generated/server";

export type AuthedCtx = QueryCtx | MutationCtx;

export async function requireClerkUserId(ctx: AuthedCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  // With Clerk JWT auth, `subject` is the Clerk user id.
  return identity.subject;
}

export async function getMyUserRow(ctx: AuthedCtx) {
  const clerkUserId = await requireClerkUserId(ctx);
  return await ctx.db
    .query("users")
    .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", clerkUserId))
    .unique();
}

export async function requireRole(ctx: AuthedCtx, role: "doctor" | "patient") {
  const user = await getMyUserRow(ctx);
  if (!user) throw new Error("Profile not set up");
  if (user.role !== role) throw new Error("Forbidden");
  return user;
}

export function randomInviteCode(length = 8): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // avoids ambiguous chars
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}
