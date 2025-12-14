import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { useClerk } from "@clerk/clerk-expo";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function PatientAccountScreen() {
  const { signOut } = useClerk();
  const me = useQuery(anyApi.users.getMyProfile, {});

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Account</ThemedText>
      <ThemedText>
        Role: <ThemedText type="defaultSemiBold">patient</ThemedText>
      </ThemedText>
      <ThemedText>
        Name: <ThemedText type="defaultSemiBold">{me && me !== null ? me.displayName ?? "(not set)" : "…"}</ThemedText>
      </ThemedText>

      <Pressable style={styles.button} onPress={() => signOut()}>
        <ThemedText type="defaultSemiBold">Sign out</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  button: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
});
