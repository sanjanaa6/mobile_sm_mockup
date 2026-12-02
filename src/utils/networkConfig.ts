/**
 * Network configuration helper
 * Supports adb reverse tunneling for physical Android devices without WiFi
 *
 * Setup (run once per USB connection):
 *   adb reverse tcp:8081 tcp:8081
 *   adb reverse tcp:3000 tcp:3000
 *
 * Then set in .env:
 *   EXPO_PUBLIC_API_URL=http://127.0.0.1:3000
 */

import { env } from "@/config/env";
import { Platform } from "react-native";

/**
 * Get the correct API URL for the current environment.
 * When using `adb reverse`, 127.0.0.1 on the device maps to the host machine.
 */
export function getApiUrl(): string {
  const configuredUrl = env.api.baseUrl;

  if (__DEV__) {
    console.log("📱 Platform:", Platform.OS);
    console.log("🔧 API URL:", configuredUrl);

    if (
      configuredUrl.includes("127.0.0.1") ||
      configuredUrl.includes("localhost")
    ) {
      if (Platform.OS === "android") {
        console.log(
          "💡 Using adb reverse tunnel — make sure you ran:\n" +
            "   adb reverse tcp:3000 tcp:3000",
        );
      }
    }
  }

  return configuredUrl;
}

/**
 * Validate that the API URL is accessible.
 * Call on app startup to verify connectivity.
 */
export async function validateApiConnection(): Promise<boolean> {
  const url = getApiUrl();

  try {
    console.log("🧪 Testing API connection to:", url);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${url}/api/health`, {
      method: "GET",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      console.log("✅ API connection successful!");
      return true;
    }
  } catch (error) {
    console.error("❌ API connection failed:", error);
    if (__DEV__) {
      console.warn(
        "🔌 Backend not reachable. If using a physical device:\n" +
          "   Run: adb reverse tcp:3000 tcp:3000\n" +
          "   Make sure backend is running on port 3000",
      );
    }
  }

  return false;
}
