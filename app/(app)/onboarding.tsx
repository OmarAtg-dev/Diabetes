import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { anyApi } from "convex/server";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function OnboardingScreen() {
  const router = useRouter();

  const createDoctor = useMutation(anyApi.users.createDoctorProfile);
  const createPatient = useMutation(anyApi.users.createPatientProfileByInviteCode);

  const [inviteCode, setInviteCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState<"doctor" | "patient" | null>(null);

  const normalizedInvite = useMemo(() => inviteCode.trim().toUpperCase(), [inviteCode]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Set up your account</ThemedText>
      <ThemedText style={styles.subtitle}>
        Choose your role. Doctors manage patients. Patients join using an invite code from their doctor.
      </ThemedText>

      <ThemedText type="defaultSemiBold">Display name (optional)</ThemedText>
      <TextInput
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Dr. Smith / Alex"
        style={styles.input}
      />

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">I’m a Doctor</ThemedText>
        <Pressable
          disabled={loading !== null}
          onPress={async () => {
            try {
              setLoading("doctor");
              await createDoctor({ displayName: displayName.trim() || undefined });
              router.replace("/(app)");
            } catch (e: any) {
              Alert.alert("Could not create doctor profile", e?.message ?? String(e));
            } finally {
              setLoading(null);
            }
          }}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, loading && styles.buttonDisabled]}
        >
          <ThemedText type="defaultSemiBold">{loading === "doctor" ? "Creating…" : "Continue as Doctor"}</ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">I’m a Patient</ThemedText>
        <ThemedText style={styles.hint}>Enter the invite code your doctor shared with you.</ThemedText>
        <TextInput
          value={inviteCode}
          onChangeText={setInviteCode}
          placeholder="INVITE CODE"
          autoCapitalize="characters"
          style={styles.input}
        />
        <Pressable
          disabled={loading !== null || normalizedInvite.length < 6}
          onPress={async () => {
            try {
              setLoading("patient");
              await createPatient({
                inviteCode: normalizedInvite,
                displayName: displayName.trim() || undefined,
              });
              router.replace("/(app)");
            } catch (e: any) {
              Alert.alert("Could not join", e?.message ?? String(e));
            } finally {
              setLoading(null);
            }
          }}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, (loading || normalizedInvite.length < 6) && styles.buttonDisabled]}
        >
          <ThemedText type="defaultSemiBold">{loading === "patient" ? "Joining…" : "Join as Patient"}</ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  subtitle: { opacity: 0.8, marginBottom: 6 },
  card: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  hint: { opacity: 0.8 },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonPressed: { opacity: 0.7 },
  buttonDisabled: { opacity: 0.5 },
});
