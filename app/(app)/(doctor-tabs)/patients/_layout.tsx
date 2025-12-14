import React from "react";
import { Stack } from "expo-router";

export default function DoctorPatientsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Patients" }} />
      <Stack.Screen name="[patientId]" options={{ title: "Patient" }} />
    </Stack>
  );
}
