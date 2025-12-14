import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import { Image } from "expo-image";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function DoctorPatientDetail() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();

  const entries = useQuery(anyApi.entries.doctorListEntriesForPatient, {
    patientId: patientId as any,
  });

  const validate = useMutation(anyApi.entries.doctorValidateEntry);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">Patient</ThemedText>
      <ThemedText style={styles.hint}>ID: {String(patientId)}</ThemedText>

      <ThemedText type="subtitle">Submissions</ThemedText>

      {entries === undefined ? (
        <ThemedText>Loading…</ThemedText>
      ) : entries.length === 0 ? (
        <ThemedText style={styles.hint}>No submissions yet.</ThemedText>
      ) : (
        <View style={styles.list}>
          {entries.map((e: any) => {
            const validated = !!e.validatedAt;
            return (
              <ThemedView key={e._id} style={styles.card}>
                <ThemedText type="defaultSemiBold">{e.glucoseMgDl} mg/dL</ThemedText>
                <ThemedText style={styles.hint}>
                  Measured: {new Date(e.measuredAt).toLocaleString()}
                </ThemedText>
                <ThemedText style={styles.hint}>
                  Status: {validated ? `validated (${new Date(e.validatedAt).toLocaleString()})` : "pending"}
                </ThemedText>
                {e.notes ? <ThemedText style={styles.hint}>Notes: {e.notes}</ThemedText> : null}

                {e.scanUrl ? (
                  <Image source={{ uri: e.scanUrl }} style={styles.image} contentFit="cover" />
                ) : (
                  <ThemedText style={styles.hint}>No image URL</ThemedText>
                )}

                {!validated ? (
                  <Pressable
                    style={styles.button}
                    onPress={async () => {
                      try {
                        await validate({ entryId: e._id });
                      } catch (err: any) {
                        Alert.alert("Could not validate", err?.message ?? String(err));
                      }
                    }}
                  >
                    <ThemedText type="defaultSemiBold">Validate</ThemedText>
                  </Pressable>
                ) : null}
              </ThemedView>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  hint: { opacity: 0.8 },
  list: { gap: 12 },
  card: { borderWidth: 1, borderColor: "#999", borderRadius: 14, padding: 14, gap: 8 },
  image: { width: "100%", height: 220, borderRadius: 12, backgroundColor: "#ddd" },
  button: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
});
