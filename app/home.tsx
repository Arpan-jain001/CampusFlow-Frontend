// app/home.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  BackHandler,
  Alert,
  RefreshControl,
} from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { getAuth, clearAuth } from "../src/auth/storage";
import { api } from "../src/services/api";

const { width } = Dimensions.get("window");

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [user, setUser] = useState<any | null>(null);
  const [todayCount, setTodayCount] = useState(0);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [assignmentsToday, setAssignmentsToday] = useState(0);
  const [quizzesUpcoming, setQuizzesUpcoming] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSectionOpen, setProfileSectionOpen] = useState(true);
  const [settingsSectionOpen, setSettingsSectionOpen] = useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadAuth = async () => {
    const { token, user } = await getAuth();
    setIsLoggedIn(!!token);
    if (user?.name) setName(user.name);
    setUser(user || null);
  };

  const loadDashboard = async () => {
    try {
      const res = await api.get("/dashboard/stats");
      const s = res.data;
      setTodayCount(typeof s.tasksToday === "number" ? s.tasksToday : 0);
      setUpcomingCount(
        typeof s.tasksUpcoming === "number" ? s.tasksUpcoming : 0
      );
      setAssignmentsToday(
        typeof s.assignmentsToday === "number" ? s.assignmentsToday : 0
      );
      setQuizzesUpcoming(
        typeof s.quizzesUpcoming === "number" ? s.quizzesUpcoming : 0
      );
    } catch (e) {
      console.log("Home dashboard stats error", e);
    }
  };

  useEffect(() => {
    (async () => {
      await loadAuth();
      await loadDashboard();
    })();
  }, []);

  // screen focus hone par stats refresh
  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadAuth(), loadDashboard()]);
    setRefreshing(false);
  }, []);

  // Back press: close sidebar if open
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (profileOpen) {
          setProfileOpen(false);
          return true;
        }
        return false;
      };

      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );
      return () => sub.remove();
    }, [profileOpen])
  );

  const requireAuth = () => {
    if (isLoggedIn) return true;
    Alert.alert(
      "Login required",
      "You have to sign in first to use CampusFlow features.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Go to sign in",
          onPress: () => router.replace("/sign-in" as never),
        },
      ]
    );
    return false;
  };

  const greeting = getGreeting();

  return (
    <View style={styles.root}>
      <View style={styles.gradientBackground} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2563EB", "#F97316", "#10B981"]}
            tintColor="#2563EB"
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topRow}>
          <View>
            <Text style={styles.company}>UrbanTales</Text>
            <Text style={styles.brand}>CampusFlow</Text>
          </View>
          <Pressable
            style={styles.userBadge}
            onPress={() => {
              if (!requireAuth()) return;
              setProfileOpen(true);
            }}
          >
            <Text style={styles.userBadgeText}>
              {name ? name.charAt(0).toUpperCase() : "U"}
            </Text>
          </Pressable>
        </View>

        {/* Hero card */}
        <View style={styles.heroCard}>
          <Text style={styles.greeting}>{greeting}</Text>

          {name ? (
            <MaskedView
              style={{ marginTop: 4, marginBottom: 8 }}
              maskElement={
                <Text style={[styles.greetingName, { color: "black" }]}>
                  {name}
                </Text>
              }
            >
              <LinearGradient
                colors={[
                  "rgba(244, 114, 182, 1)",
                  "rgba(129, 140, 248, 1)",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.greetingName, { opacity: 0 }]}>
                  {name}
                </Text>
              </LinearGradient>
            </MaskedView>
          ) : null}

          <Text style={styles.subtitle}>
            Welcome back to your campus command center. Review today's work
            and glide through your semester.
          </Text>

          {/* Stats grid */}
          <View style={styles.heroStatsGrid}>
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatLabel}>Today 📌</Text>
              <Text style={styles.heroStatValue}>{todayCount}</Text>
              <Text style={styles.heroStatHint}>tasks due</Text>
            </View>
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatLabel}>Upcoming 🚀</Text>
              <Text style={styles.heroStatValue}>{upcomingCount}</Text>
              <Text style={styles.heroStatHint}>tasks ahead</Text>
            </View>
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatLabel}>Assignments 🧾</Text>
              <Text style={styles.heroStatValue}>{assignmentsToday}</Text>
              <Text style={styles.heroStatHint}>due today</Text>
            </View>
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatLabel}>Quizzes ❓</Text>
              <Text style={styles.heroStatValue}>{quizzesUpcoming}</Text>
              <Text style={styles.heroStatHint}>upcoming</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/tasks" as never);
            }}
          >
            <Text style={styles.primaryButtonText}>
              Open tasks dashboard →
            </Text>
          </Pressable>
        </View>

        {/* Quick access */}
        <Text style={styles.sectionTitle}>Quick access ⚡</Text>

        <View style={styles.quickGrid}>
          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardBlue,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/tasks" as never);
            }}
          >
            <Text style={styles.quickIcon}>✅</Text>
            <Text style={styles.quickTitle}>Tasks</Text>
            <Text style={styles.quickText}>
              Create, prioritize and track all your assignments in one elegant
              view.
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardTeal,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/notes" as never);
            }}
          >
            <Text style={styles.quickIcon}>📝</Text>
            <Text style={styles.quickTitle}>Notes</Text>
            <Text style={styles.quickText}>
              Capture clean, subject‑wise notes you can scan in seconds.
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardPurple,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/events" as never);
            }}
          >
            <Text style={styles.quickIcon}>📅</Text>
            <Text style={styles.quickTitle}>Events</Text>
            <Text style={styles.quickText}>
              Keep exams, viva and club meets on a single smart calendar.
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardBlue,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/activity" as never);
            }}
          >
            <Text style={styles.quickIcon}>🔔</Text>
            <Text style={styles.quickTitle}>Activity</Text>
            <Text style={styles.quickText}>
              See recent updates from your tasks, notes and events.
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardBlue,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/assignments" as never);
            }}
          >
            <Text style={styles.quickIcon}>📚</Text>
            <Text style={styles.quickTitle}>Assignments</Text>
            <Text style={styles.quickText}>
              Review all theory, practical and coding work assigned to you.
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardPurple,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/quizzes" as never);
            }}
          >
            <Text style={styles.quickIcon}>❓</Text>
            <Text style={styles.quickTitle}>Quizzes</Text>
            <Text style={styles.quickText}>
              Attempt scheduled quizzes at the exact time set by your faculty.
            </Text>
          </Pressable>
        </View>

        <View style={styles.quickGrid}>
          {/* ... tumhare existing Tasks / Notes / Events / Activity / Assignments / Quizzes cards ... */}

          {/* About & contact */}
          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardTeal,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              router.push("/about-contact" as never);
            }}
          >
            <Text style={styles.quickIcon}>👤</Text>
            <Text style={styles.quickTitle}>About & contact</Text>
            <Text style={styles.quickText}>
              Learn who built CampusFlow, why it exists and how to reach Arpan Jain.
            </Text>
          </Pressable>

          {/* Meeting slots */}
          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              styles.quickCardBlue,
              pressed && styles.quickCardPressed,
            ]}
            onPress={() => {
              if (!requireAuth()) return;
              router.push("/slots" as never);
            }}
          >
            <Text style={styles.quickIcon}>🕒</Text>
            <Text style={styles.quickTitle}>Book a slot</Text>
            <Text style={styles.quickText}>
              Check the calendar and reserve an available time slot with your faculty.
            </Text>
          </Pressable>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Smart tip 💡</Text>
          <Text style={styles.infoText}>
            Spend 2 minutes each morning inside CampusFlow to review today's
            tasks and upcoming work. Tiny routine, huge boost to your focus.
          </Text>
        </View>
      </ScrollView>

      {/* Sidebar */}
      {profileOpen && (
        <View style={styles.profileOverlay}>
          <Pressable
            style={styles.profileBackdrop}
            onPress={() => setProfileOpen(false)}
          />
          <View style={styles.profileSheet}>
            <Text style={styles.profileTitle}>CampusFlow account</Text>

            {/* Profile accordion */}
            <Pressable
              style={styles.accordionHeader}
              onPress={() => setProfileSectionOpen((v) => !v)}
            >
              <Text style={styles.accordionTitle}>Profile</Text>
              <Text style={styles.accordionIcon}>
                {profileSectionOpen ? "▲" : "▼"}
              </Text>
            </Pressable>

            {profileSectionOpen && (
              <View style={styles.accordionBody}>
                {user && (
                  <>
                    <Text style={styles.profileName}>{user.name}</Text>
                    <Text style={styles.profileEmail}>{user.email}</Text>
                    <Text style={styles.profileMeta}>
                      {user.degree} · {user.branch} · Year {user.year}
                    </Text>
                    <Text style={styles.profileMeta}>
                      Roll #{user.rollNumber}
                    </Text>
                  </>
                )}
              </View>
            )}

            {/* Settings accordion */}
            <Pressable
              style={[styles.accordionHeader, { marginTop: 12 }]}
              onPress={() => setSettingsSectionOpen((v) => !v)}
            >
              <Text style={styles.accordionTitle}>Settings</Text>
              <Text style={styles.accordionIcon}>
                {settingsSectionOpen ? "▲" : "▼"}
              </Text>
            </Pressable>

            {settingsSectionOpen && (
              <View style={styles.accordionBody}>
                <Text style={styles.profileSettingItem}>
                  Notifications · coming soon
                </Text>
                <Text style={styles.profileSettingItem}>
                  Theme · Light (locked)
                </Text>
              </View>
            )}

            <Pressable
              style={styles.logoutButton}
              onPress={() => setLogoutDialogVisible(true)}
            >
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>

            <View style={styles.sidebarFooter}>
              <Text style={styles.sidebarFooterText}>
                © 2025 Arpan Jain
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Logout dialog */}
      {logoutDialogVisible && (
        <View style={styles.logoutOverlay}>
          <View style={styles.logoutDialog}>
            <Text style={styles.logoutEmoji}>😴</Text>
            <Text style={styles.logoutTitle}>Log out?</Text>
            <Text style={styles.logoutMessage}>
              Are you sure you want to log out from CampusFlow?
            </Text>

            <View style={styles.logoutButtonsRow}>
              <Pressable
                style={[styles.logoutDialogButton, styles.logoutCancelBtn]}
                onPress={() => setLogoutDialogVisible(false)}
              >
                <Text style={styles.logoutCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.logoutDialogButton, styles.logoutConfirmBtn]}
                onPress={async () => {
                  setLogoutDialogVisible(false);
                  setProfileOpen(false);
                  await clearAuth();
                  setIsLoggedIn(false);
                  router.replace("/sign-in" as never);
                }}
              >
                <Text style={styles.logoutConfirmText}>Yes, log out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  gradientBackground: {
    position: "absolute",
    top: -100,
    left: -80,
    width: width * 1.6,
    height: width * 1.2,
    borderRadius: width,
    backgroundColor: "#DBEAFE",
    opacity: 0.7,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  company: {
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#6B7280",
    fontWeight: "600",
  },
  brand: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginTop: 2,
  },
  userBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 6,
  },
  userBadgeText: {
    color: "#F9FAFB",
    fontWeight: "700",
    fontSize: 16,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
    elevation: 4,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 18,
    fontWeight: "500",
    color: "#6B7280",
  },
  greetingName: {
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 16,
  },
  heroStatsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingVertical: 8,
    marginBottom: 16,
  },
  heroStatBox: {
    width: "50%",
    alignItems: "center",
    marginVertical: 4,
  },
  heroStatLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#9CA3AF",
  },
  heroStatValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginTop: 2,
  },
  heroStatHint: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: "#2563EB",
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 10,
  },
  quickGrid: {
    rowGap: 10,
    marginBottom: 16,
  },
  quickCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  quickCardBlue: {
    backgroundColor: "#EEF2FF",
  },
  quickCardTeal: {
    backgroundColor: "#ECFEFF",
  },
  quickCardPurple: {
    backgroundColor: "#F5F3FF",
  },
  quickCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  quickIcon: {
    fontSize: 20,
    marginBottom: 6,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  quickText: {
    fontSize: 12,
    color: "#4B5563",
  },
  infoCard: {
    marginTop: 4,
    borderRadius: 20,
    padding: 14,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: "#6B7280",
  },
  profileOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  profileBackdrop: {
    flex: 1,
  },
  profileSheet: {
    width: 320,
    maxWidth: "85%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 18,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: -4, height: 0 },
    shadowRadius: 16,
    elevation: 12,
  },
  profileTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 12,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  accordionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  accordionIcon: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  accordionBody: {
    paddingVertical: 6,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  profileEmail: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  profileMeta: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  profileSettingItem: {
    fontSize: 12,
    color: "#4B5563",
    marginBottom: 4,
  },
  logoutButton: {
    marginTop: 16,
    backgroundColor: "#FEE2E2",
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
  },
  logoutText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#B91C1C",
  },
  sidebarFooter: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 8,
  },
  sidebarFooterText: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  logoutOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  logoutDialog: {
    width: "80%",
    maxWidth: 340,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 16,
    alignItems: "center",
  },
  logoutEmoji: {
    fontSize: 30,
    marginBottom: 4,
  },
  logoutTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  logoutMessage: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 14,
  },
  logoutButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    columnGap: 8,
  },
  logoutDialogButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
  },
  logoutCancelBtn: {
    backgroundColor: "#E5E7EB",
  },
  logoutConfirmBtn: {
    backgroundColor: "#EF4444",
  },
  logoutCancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  logoutConfirmText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F9FAFB",
  },
});
