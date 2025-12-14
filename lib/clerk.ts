import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { requireEnv } from "./env";

export const clerkPublishableKey = requireEnv("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY");
export { tokenCache };
