import { mutation } from "./_generated/server";
import { requireClerkUserId } from "./lib/auth";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    // Require auth even for upload URLs.
    await requireClerkUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
