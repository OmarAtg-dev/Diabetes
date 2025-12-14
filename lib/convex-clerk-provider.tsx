import React, { useMemo } from "react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { useAuth } from "@clerk/clerk-expo";
import { requireEnv } from "./env";

const convex = new ConvexReactClient(requireEnv("EXPO_PUBLIC_CONVEX_URL"));

function useClerkConvexAuth() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  return useMemo(
    () => ({
      isLoading: !isLoaded,
      isAuthenticated: !!isSignedIn,
      fetchAccessToken: async () => {
        // Clerk JWT template should be configured to match Convex's auth provider.
        // If you don't use templates, Convex can use the default session JWT.
        const token = (await getToken({ template: "convex" })) ?? (await getToken());
        return token ?? null;
      },
    }),
    [getToken, isLoaded, isSignedIn],
  );
}

export function ConvexClerkProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useClerkConvexAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}
