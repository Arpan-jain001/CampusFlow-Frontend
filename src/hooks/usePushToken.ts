import { useEffect } from "react";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { api } from "../services/api";
import { getAuth, clearAuth } from "../auth/storage";

async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    console.log("Push needs a physical device");
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Notification permission not granted");
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ||
    Constants?.easConfig?.projectId;

  const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
  console.log("Expo push token:", tokenData.data);
  return tokenData.data;
}

export function usePushToken() {
  useEffect(() => {
    (async () => {
      try {
        const auth = await getAuth();
        if (!auth?.token) return; // not logged in

        const token = await registerForPushNotificationsAsync();
        if (!token) return;

        await api.post("/me/push-token", { pushToken: token });
        console.log("Push token saved to backend");
      } catch (e: any) {
        const msg = e?.response?.data?.message;
        console.log(
          "Push token register error",
          e?.response?.data || e.message
        );

        if (msg === "User not found") {
          await clearAuth(); // stale user → auto logout once
        }
      }
    })();
  }, []);
}
