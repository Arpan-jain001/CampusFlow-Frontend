// app/home-admin.tsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";
import { clearAuth } from "../src/auth/storage";

type UserItem = {
  _id: string;
  name: string;
  rollNumber: number;
  email: string;
};

function AnimatedCardButton({
  label,
  icon,
  color,
  onPress,
}: {
  label: string;
  icon: string;
  color: string;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={[styles.actionOuterShadow, { transform: [{ scale }] }]}>
      <Pressable
        android_ripple={{ color: "rgba(148,163,184,0.2)", borderless: false }}
        style={[styles.actionButton, { backgroundColor: color }]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.actionIconBadge}>
          <Text style={styles.actionIcon}>{icon}</Text>
        </View>
        <Text style={styles.actionLabel}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function HomeAdminScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [logoutVisible, setLogoutVisible] = useState(false);
  const logoutScale = useRef(new Animated.Value(0.9)).current;
  const logoutOpacity = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (e: any) {
      console.log(
        "Admin users load error",
        e?.response?.status,
        e?.response?.data || e.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = useCallback(() => {
    load();
  }, []);

  const openLogoutModal = () => {
    setLogoutVisible(true);
    logoutScale.setValue(0.9);
    logoutOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(logoutOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(logoutScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 6,
      }),
    ]).start();
  };

  const closeLogoutModal = () => {
    Animated.parallel([
      Animated.timing(logoutOpacity, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(logoutScale, {
        toValue: 0.9,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => setLogoutVisible(false));
  };

  const confirmLogout = async () => {
    try {
      await clearAuth();
    } catch (e) {
      console.log("clearAuth error", e);
    }
    setLogoutVisible(false);
    router.replace("/sign-in" as never);
  };

  return (
    <View style={styles.root}>
      {/* subtle background gradient blocks */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Top header + logout sticker */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.appLabel}>CampusFlow · Admin</Text>
            <Text style={styles.appTitle}>Control center</Text>
            <Text style={styles.appSubtitle}>
              Create work items, broadcast updates and dive into any student&apos;s
              workspace.
            </Text>
          </View>

          <Pressable style={styles.logoutSticker} onPress={openLogoutModal}>
            <Text style={styles.logoutEmoji}>🚪</Text>
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        {/* Global actions */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Quick create</Text>
          <Text style={styles.sectionHint}>Send items to all or many students</Text>
        </View>

        <View style={styles.actionsGrid}>
          <View style={styles.actionsRow}>
            <AnimatedCardButton
              label="Add task"
              icon="✅"
              color="#EFF6FF"
              onPress={() =>
                router.push("/admin-create-task-global" as never)
              }
            />
            <AnimatedCardButton
              label="Add event"
              icon="📅"
              color="#FEF3C7"
              onPress={() =>
                router.push("/admin-create-event-global" as never)
              }
            />
          </View>
          <View style={styles.actionsRow}>
            <AnimatedCardButton
              label="Add note"
              icon="📝"
              color="#ECFEFF"
              onPress={() =>
                router.push("/admin-create-note-global" as never)
              }
            />
            <AnimatedCardButton
              label="Add activity"
              icon="🔔"
              color="#F3E8FF"
              onPress={() =>
                router.push("/admin-create-activity-global" as never)
              }
            />
          </View>
          <View style={styles.actionsRow}>
            <AnimatedCardButton
              label="Add assignment"
              icon="📚"
              color="#E0F2FE"
              onPress={() =>
                router.push("/admin-create-assignment-global" as never)
              }
            />
            <AnimatedCardButton
              label="Add quiz"
              icon="❓"
              color="#FEE2E2"
              onPress={() =>
                router.push("/admin-create-quiz-global" as never)
              }
            />
          </View>
        </View>

        {/* Admin tools */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Admin tools</Text>
          <Text style={styles.sectionHint}>
            Learn about CampusFlow and manage meeting slots.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="About & contact"
            icon="👤"
            color="#E5DEFF"
            onPress={() => router.push("/about-contact" as never)}
          />
          <AnimatedCardButton
            label="Manage slots"
            icon="🕒"
            color="#E0F2FE"
            onPress={() => router.push("/admin-slots" as never)}
          />
        </View>

        {/* View all notes for admin */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Content management</Text>
          <Text style={styles.sectionHint}>
            Review every note uploaded by students or admins.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="View all notes"
            icon="🗂️"
            color="#E0F2FE"
            onPress={() => router.push("/admin-all-notes" as never)}
          />
        </View>

        {/* View all events for admin */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Events overview</Text>
          <Text style={styles.sectionHint}>
            Browse every event created by students or admins.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="View all events"
            icon="📅"
            color="#DCFCE7"
            onPress={() => router.push("/admin-all-events" as never)}
          />
        </View>

        {/* Admin activity log */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Activity log</Text>
          <Text style={styles.sectionHint}>
            See who created, updated or deleted items across CampusFlow.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="View activity"
            icon="📊"
            color="#F1F5F9"
            onPress={() => router.push("/admin-activity" as never)}
          />
        </View>

        {/* View all assignments for admin */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Assignments</Text>
          <Text style={styles.sectionHint}>
            Monitor submissions, pending students and upload solutions.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="View all assignments"
            icon="📚"
            color="#E5DEFF"
            onPress={() => router.push("/admin-all-assignments" as never)}
          />
        </View>

        {/* View all quizzes for admin */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Quizzes</Text>
          <Text style={styles.sectionHint}>
            Monitor live attempts and see submitted scores.
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <AnimatedCardButton
            label="View all quizzes"
            icon="🧪"
            color="#DBEAFE"
            onPress={() => router.push("/admin-all-quizzes" as never)}
          />
        </View>

        {/* Students list */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Students</Text>
          <Text style={styles.sectionHint}>
            Tap a student to see their tasks, notes, events and quiz history.
          </Text>
        </View>

        {users.map((u) => (
          <Animated.View key={u._id} style={styles.userCardOuter}>
            <Pressable
              android_ripple={{
                color: "rgba(209,213,219,0.5)",
                borderless: false,
              }}
              style={styles.userCardInner}
              onPress={() =>
                router.push({
                  pathname: "/admin-user-detail",
                  params: { id: u._id },
                } as never)
              }
            >
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {u.name?.charAt(0)?.toUpperCase() || "S"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{u.name}</Text>
                <Text style={styles.userSub}>
                  Roll #{u.rollNumber} · {u.email}
                </Text>
              </View>
              <Text style={styles.userChevron}>›</Text>
            </Pressable>
          </Animated.View>
        ))}

        {users.length === 0 && !loading && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No students yet</Text>
            <Text style={styles.emptyText}>
              When students sign up, they will appear here.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Center logout modal */}
      <Modal
        visible={logoutVisible}
        transparent
        animationType="none"
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <Animated.View
            style={[
              styles.modalCard,
              {
                opacity: logoutOpacity,
                transform: [{ scale: logoutScale }],
              },
            ]}
          >
            <Text style={styles.modalEmoji}>🚪</Text>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>
              Are you sure you want to log out?
            </Text>

            <View style={styles.modalButtonsRow}>
              <Pressable
                style={[styles.modalButton, styles.modalCancel]}
                onPress={closeLogoutModal}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalConfirm]}
                onPress={confirmLogout}
              >
                <Text style={styles.modalConfirmText}>Logout</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  bgTop: {
    position: "absolute",
    top: -80,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#DBEAFE",
    opacity: 0.6,
  },
  bgBottom: {
    position: "absolute",
    bottom: -100,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#FCE7F3",
    opacity: 0.6,
  },
  content: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  headerRow: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  appLabel: {
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#6B7280",
    fontWeight: "600",
  },
  appTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginTop: 4,
  },
  appSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    paddingRight: 8,
  },
  logoutSticker: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    alignItems: "center",
  },
  logoutEmoji: {
    fontSize: 18,
    marginBottom: 2,
  },
  logoutText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B91C1C",
  },
  sectionHeaderRow: {
    marginTop: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  sectionHint: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  actionsGrid: {
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 10,
    marginBottom: 10,
  },
  actionOuterShadow: {
    flex: 1,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
    elevation: 4,
  },
  actionButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  actionIconBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 4,
  },
  actionIcon: {
    fontSize: 16,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  userCardOuter: {
    borderRadius: 18,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 2,
  },
  userCardInner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  userAvatarText: {
    color: "#1D4ED8",
    fontWeight: "700",
    fontSize: 18,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  userSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  userChevron: {
    fontSize: 22,
    color: "#9CA3AF",
    paddingLeft: 8,
  },
  emptyBox: {
    marginTop: 20,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "78%",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 24,
    elevation: 10,
    alignItems: "center",
  },
  modalEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  modalText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    marginBottom: 14,
  },
  modalButtonsRow: {
    flexDirection: "row",
    columnGap: 8,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancel: {
    backgroundColor: "#F3F4F6",
  },
  modalConfirm: {
    backgroundColor: "#DC2626",
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  modalConfirmText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FEF2F2",
  },
});
