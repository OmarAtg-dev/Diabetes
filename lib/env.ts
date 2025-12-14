export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. ` +
        `Set it in your Expo environment (e.g. .env) as EXPO_PUBLIC_...`,
    );
  }
  return value;
}
