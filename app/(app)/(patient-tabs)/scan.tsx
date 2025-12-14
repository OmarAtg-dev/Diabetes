import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { useMutation } from "convex/react";
import { anyApi } from "convex/server";
import { Image } from "expo-image";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

type UploadResponse = { storageId: string };

export default function PatientScanScreen() {
  const generateUploadUrl = useMutation(anyApi.files.generateUploadUrl);
  const createEntry = useMutation(anyApi.entries.patientCreateEntry);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [glucose, setGlucose] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const glucoseNum = useMemo(() => Number(glucose), [glucose]);
  const canSubmit = !!imageUri && Number.isFinite(glucoseNum) && glucoseNum > 0 && !submitting;

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Scan</ThemedText>
      <ThemedText style={styles.hint}>
        MVP: take a photo of your device, then confirm the value.
      </ThemedText>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            Alert.alert("Camera permission needed", "Please allow camera access to scan your device.");
            return;
          }

          const res = await ImagePicker.launchCameraAsync({
            quality: 0.8,
            allowsEditing: false,
          });

          if (res.canceled) return;
          setImageUri(res.assets[0]?.uri ?? null);
        }}
      >
        <ThemedText type="defaultSemiBold">{imageUri ? "Retake photo" : "Take photo"}</ThemedText>
      </Pressable>

      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} contentFit="cover" /> : null}

      <View style={styles.field}>
        <ThemedText type="defaultSemiBold">Glucose (mg/dL)</ThemedText>
        <TextInput
          value={glucose}
          onChangeText={setGlucose}
          placeholder="e.g. 112"
          keyboardType="numeric"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <ThemedText type="defaultSemiBold">Notes (optional)</ThemedText>
        <TextInput value={notes} onChangeText={setNotes} placeholder="Meal, symptoms, insulin, etc." style={styles.input} />
      </View>

      <Pressable
        disabled={!canSubmit}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !canSubmit && styles.buttonDisabled]}
        onPress={async () => {
          if (!imageUri) return;
          try {
            setSubmitting(true);

            const uploadUrl = await generateUploadUrl({});

            const upload = await FileSystem.uploadAsync(uploadUrl, imageUri, {
              httpMethod: "POST",
              headers: {
                "Content-Type": "image/jpeg",
              },
            });

            const parsed = JSON.parse(upload.body) as UploadResponse;
            if (!parsed?.storageId) throw new Error("Upload failed (missing storageId)");

            await createEntry({
              measuredAt: Date.now(),
              glucoseMgDl: glucoseNum,
              notes: notes.trim() || undefined,
              scanStorageId: parsed.storageId as any,
            });

            setNotes("");
            setGlucose("");
            setImageUri(null);
            Alert.alert("Submitted", "Your submission was sent to your doctor for validation.");
          } catch (e: any) {
            Alert.alert("Could not submit", e?.message ?? String(e));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <ThemedText type="defaultSemiBold">{submitting ? "Submitting…" : "Submit"}</ThemedText>
      </Pressable>

      <ThemedText style={styles.lockHint}>
        Once your doctor validates an entry, you won’t be able to change it.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  hint: { opacity: 0.8 },
  lockHint: { opacity: 0.7, fontSize: 12, marginTop: 8 },
  field: { gap: 8 },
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
  preview: { width: "100%", height: 220, borderRadius: 14, backgroundColor: "#ddd" },
});
