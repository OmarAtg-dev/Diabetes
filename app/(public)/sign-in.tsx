import React, { useCallback, useState } from "react";
import { StyleSheet, TextInput, Pressable, View } from "react-native";
import * as AuthSession from "expo-auth-session";
import { useSSO } from "@clerk/clerk-expo";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function SignInScreen() {
  const { startSSOFlow } = useSSO();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const onContinueWithGoogle = useCallback(async () => {
    try {
      setLoading(true);
      // Clerk's Expo SSO flow uses expo-web-browser under the hood.
      // On web, passing an undefined/invalid redirect URL can crash the popup flow.
      // Use AuthSession's redirect URI helper (also Clerk's internal default).
      const redirectUrl = AuthSession.makeRedirectUri({ path: "sso-callback" });
      if (!redirectUrl) throw new Error("Failed to create SSO redirect URL");
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } finally {
      setLoading(false);
    }
  }, [startSSOFlow]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Diabetes Follow-up</ThemedText>
      <ThemedText style={styles.subtitle}>
        Sign in to continue. (This MVP uses Google SSO via Clerk.)
      </ThemedText>

      {/* Placeholder for future email/password/OTP flows */}
      <View style={styles.fieldRow}>
        <ThemedText type="defaultSemiBold">Email (optional)</ThemedText>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@clinic.com"
          style={styles.input}
        />
      </View>

      <Pressable
        onPress={onContinueWithGoogle}
        disabled={loading}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, loading && styles.buttonDisabled]}
      >
        <ThemedText type="defaultSemiBold">{loading ? "Signing in…" : "Continue with Google"}</ThemedText>
      </Pressable>

      <ThemedText style={styles.footer}>
        Note: You’ll need to enable Google OAuth in Clerk and set the Expo redirect URL.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 14,
    justifyContent: "center",
  },
  subtitle: {
    opacity: 0.8,
  },
  fieldRow: {
    gap: 8,
    marginTop: 8,
  },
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
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  footer: {
    marginTop: 18,
    opacity: 0.7,
    fontSize: 12,
  },
});
