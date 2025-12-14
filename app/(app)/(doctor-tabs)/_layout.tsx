import React from "react";
import { Tabs, Redirect } from "expo-router";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";

export default function DoctorTabsLayout() {
  const me = useQuery(anyApi.users.getMyProfile, {});

  if (me === undefined) return null;
  if (me === null) return <Redirect href="/(app)/onboarding" />;
  if (me.role !== "doctor") return <Redirect href="/(app)" />;

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="patients" options={{ title: "Patients" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  );
}
