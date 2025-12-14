import React from "react";
import { Redirect } from "expo-router";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";

export default function AppIndex() {
  const me = useQuery(anyApi.users.getMyProfile, {});

  // Loading
  if (me === undefined) return null;

  if (me === null) return <Redirect href="/(app)/onboarding" />;

  if (me.role === "doctor") return <Redirect href="/(app)/(doctor-tabs)/patients" />;
  return <Redirect href="/(app)/(patient-tabs)/scan" />;
}
