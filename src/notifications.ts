import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

Notifications.setNotificationHandler({
  handleNotification: async (): Promise<Notifications.NotificationBehavior> => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "web") return null;
  if (!Device.isDevice) return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    return null;
  }

  if (Device.isDevice && (Platform.OS === "ios" || Platform.OS === "android")) {
    try {
      const tokenRes = await Notifications.getExpoPushTokenAsync();
      return tokenRes.data;
    } catch (err) {
      console.log("Expo push token error", err);
      return null;
    }
  }
  return null;
}

export async function scheduleReminderNotification(
  title: string,
  body: string,
  dateTimeISO: string
) {
  const eventTime = new Date(dateTimeISO);
  const triggerDate = new Date(eventTime.getTime() - 10 * 60 * 1000);

  if (triggerDate.getTime() <= Date.now()) return;

  const secondsFromNow = Math.round((triggerDate.getTime() - Date.now()) / 1000);
  if (secondsFromNow <= 0) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: Platform.OS === "android" ? undefined : "default",
      data: { kind: "reminder" },
    },
    trigger: {
      type: "time",
      seconds: secondsFromNow,
      repeats: false,
    } as any,
  });
}
