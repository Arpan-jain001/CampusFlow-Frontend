// app/_layout.tsx
import React, { useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import {
  View,
  ActivityIndicator,
  BackHandler,
  Modal,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { getAuth } from "../src/auth/storage";
import { usePushToken } from "../src/hooks/usePushToken";
import AnimatedSplash from "../components/AnimatedSplash";

// Foreground notifications config
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Splash screen animation
SplashScreen.setOptions({
  duration: 800,
  fade: true,
});

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({});
  const [exitVisible, setExitVisible] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [splashDone, setSplashDone] = useState(false);

  const router = useRouter();
  const segments = useSegments();

  // Expo push token register + backend ko send
  usePushToken();

  // Auth guard
  useEffect(() => {
    (async () => {
      const auth = await getAuth(); // { token, user } | null
      const firstSeg =
        Array.isArray(segments) && segments.length > 0 ? segments[0] : "";

      const inAuthFlow =
        firstSeg === "sign-in" ||
        firstSeg === "sign-up" ||
        firstSeg === "verify-otp" ||
        firstSeg === "forgot-password";

      if (!auth?.token && !inAuthFlow) {
        router.replace("/sign-in" as never);
      } else if (auth?.token && firstSeg === "") {
        if (auth.user?.role === "admin") {
          router.replace("/home-admin" as never);
        } else {
          router.replace("/home" as never);
        }
      }
      setCheckingAuth(false);
    })();
  }, [segments]);

  // Notification tap → deep link
  useEffect(() => {
    const sub =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as any;

        if (data.kind === "quiz" && data.quizId) {
          router.push({
            pathname: "/quiz-attempt",
            params: { id: data.quizId },
          } as never);
        } else if (data.kind === "task" && data.taskId) {
          router.push({
            pathname: "/task-detail",
            params: { id: data.taskId },
          } as never);
        } else if (data.kind === "assignment" && data.assignmentId) {
          router.push({
            pathname: "/assignment-detail",
            params: { id: data.assignmentId },
          } as never);
        } else if (data.kind === "event" && data.eventId) {
          router.push({
            pathname: "/event-detail",
            params: { id: data.eventId },
          } as never);
        } else if (data.kind === "activity") {
          // Activity / announcements ke लिए notifications screen
          router.push("/notifications" as never);
        }
      });

    return () => sub.remove();
  }, []);

  // Android back press → exit confirm on home only
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const backAction = () => {
      const seg = Array.isArray(segments) ? segments : [];

      const onRoot = seg.length === 0;
      const onHome = seg.length === 1 && seg[0] === "home";
      const onHomeAdmin = seg.length === 1 && seg[0] === "home-admin";
      const isHomeScreen = onRoot || onHome || onHomeAdmin;

      if (!isHomeScreen) {
        return false;
      }

      if (exitVisible) {
        setExitVisible(false);
        return true;
      }
      setExitVisible(true);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [exitVisible, segments]);

  const appReady = fontsLoaded && !checkingAuth;

  // Animated splash
  if (!splashDone) {
    return (
      <AnimatedSplash
        onDone={() => {
          setSplashDone(true);
        }}
      />
    );
  }

  if (!appReady) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTransparent: true,
          headerTitle: "",
          headerTintColor: "#111827",
        }}
      >
        <Stack.Screen
          name="home"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="home-admin"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="sign-up"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="sign-in"
          options={{ headerShown: false }}
        />
        {/* OTP & forgot password screens */}
        <Stack.Screen
          name="verify-otp"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="forgot-password"
          options={{ headerShown: false }}
        />
      </Stack>

      {/* Exit confirmation bottom sheet */}
      <Modal
        visible={exitVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setExitVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <Text style={styles.title}>Exit CampusFlow?</Text>
            <Text style={styles.message}>
              Are you sure you want to close the app?
            </Text>

            <View style={styles.buttonRow}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setExitVisible(false)}
              >
                <Text style={styles.cancelText}>No, stay here</Text>
              </Pressable>

              <Pressable
                style={[styles.button, styles.exitButton]}
                onPress={() => BackHandler.exitApp()}
              >
                <Text style={styles.exitText}>Yes, exit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  bottomSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: -6 },
    shadowRadius: 12,
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  message: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    columnGap: 10,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  cancelButton: {
    backgroundColor: "#E5E7EB",
  },
  exitButton: {
    backgroundColor: "#EF4444",
  },
  cancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  exitText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F9FAFB",
  },
});
