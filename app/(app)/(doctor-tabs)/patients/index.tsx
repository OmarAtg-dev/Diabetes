import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Link } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function DoctorPatientsIndex() {
  const patients = useQuery(anyApi.patients.doctorListPatients, {});
  const createPatient = useMutation(anyApi.patients.doctorCreatePatient);

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [lastInvite, setLastInvite] = useState<string | null>(null);

  const canCreate = useMemo(() => name.trim().length >= 2 && !creating, [creating, name]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">Create patient</ThemedText>
        <TextInput value={name} onChangeText={setName} placeholder="Patient name" style={styles.input} />
        <Pressable
          disabled={!canCreate}
          onPress={async () => {
            try {
              setCreating(true);
              const p = await createPatient({ name: name.trim() });
              setName("");
              setLastInvite(p?.inviteCode ?? null);
              Alert.alert("Patient created", `Invite code: ${p?.inviteCode ?? "(missing)"}`);
            } catch (e: any) {
              Alert.alert("Could not create patient", e?.message ?? String(e));
            } finally {
              setCreating(false);
            }
          }}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !canCreate && styles.buttonDisabled]}
        >
          <ThemedText type="defaultSemiBold">{creating ? "Creating…" : "Create & generate invite"}</ThemedText>
        </Pressable>
        {lastInvite ? (
          <ThemedText style={styles.hint}>
            Latest invite code: <ThemedText type="defaultSemiBold">{lastInvite}</ThemedText>
          </ThemedText>
        ) : null}
      </ThemedView>

      <ThemedText type="subtitle">Your patients</ThemedText>

      {patients === undefined ? (
        <ThemedText>Loading…</ThemedText>
      ) : patients.length === 0 ? (
        <ThemedText style={styles.hint}>No patients yet.</ThemedText>
      ) : (
        <View style={styles.list}>
          {patients.map((p: any) => (
            <Link
              key={p._id}
              href={{ pathname: "/(app)/(doctor-tabs)/patients/[patientId]", params: { patientId: p._id } }}
              asChild
            >
              <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <ThemedText type="defaultSemiBold">{p.name}</ThemedText>
                  <ThemedText style={styles.hint}>Invite: {p.inviteCode}</ThemedText>
                  <ThemedText style={styles.hint}>
                    Status: {p.patientClerkUserId ? "claimed" : "not claimed"}
                  </ThemedText>
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  card: { borderWidth: 1, borderColor: "#999", borderRadius: 14, padding: 14, gap: 10 },
  input: { borderWidth: 1, borderColor: "#999", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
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
  hint: { opacity: 0.8 },
  list: { gap: 10, marginTop: 6 },
  row: { borderWidth: 1, borderColor: "#999", borderRadius: 12, padding: 12 },
  rowPressed: { opacity: 0.7 },
});
