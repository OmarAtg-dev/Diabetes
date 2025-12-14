import React from "react";
import { Tabs, Redirect } from "expo-router";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";

export default function PatientTabsLayout() {
  const me = useQuery(anyApi.users.getMyProfile, {});

  if (me === undefined) return null;
  if (me === null) return <Redirect href="/(app)/onboarding" />;
  if (me.role !== "patient") return <Redirect href="/(app)" />;

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="scan" options={{ title: "Scan" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  );
}
