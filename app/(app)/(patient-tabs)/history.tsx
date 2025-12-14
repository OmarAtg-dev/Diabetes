import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function PatientHistoryScreen() {
  const entries = useQuery(anyApi.entries.patientListMyEntries, {});
  const deleteEntry = useMutation(anyApi.entries.patientDeleteEntryIfNotValidated);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">History</ThemedText>

      {entries === undefined ? (
        <ThemedText>Loading…</ThemedText>
      ) : entries.length === 0 ? (
        <ThemedText style={styles.hint}>No entries yet.</ThemedText>
      ) : (
        <View style={styles.list}>
          {entries.map((e: any) => {
            const validated = !!e.validatedAt;
            return (
              <ThemedView key={e._id} style={styles.card}>
                <ThemedText type="defaultSemiBold">{e.glucoseMgDl} mg/dL</ThemedText>
                <ThemedText style={styles.hint}>{new Date(e.measuredAt).toLocaleString()}</ThemedText>
                <ThemedText style={styles.hint}>Status: {validated ? "validated" : "pending"}</ThemedText>
                {e.notes ? <ThemedText style={styles.hint}>Notes: {e.notes}</ThemedText> : null}

                {e.scanUrl ? (
                  <Image source={{ uri: e.scanUrl }} style={styles.image} contentFit="cover" />
                ) : null}

                {!validated ? (
                  <Pressable
                    style={styles.button}
                    onPress={async () => {
                      try {
                        await deleteEntry({ entryId: e._id });
                      } catch (err: any) {
                        Alert.alert("Could not delete", err?.message ?? String(err));
                      }
                    }}
                  >
                    <ThemedText type="defaultSemiBold">Delete (before validation)</ThemedText>
                  </Pressable>
                ) : (
                  <ThemedText style={styles.locked}>Locked after validation</ThemedText>
                )}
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
  locked: { opacity: 0.7, fontSize: 12, marginTop: 6 },
  list: { gap: 12 },
  card: { borderWidth: 1, borderColor: "#999", borderRadius: 14, padding: 14, gap: 8 },
  image: { width: "100%", height: 180, borderRadius: 12, backgroundColor: "#ddd" },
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
