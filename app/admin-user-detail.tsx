// app/admin-user-detail.tsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

function SmallAction({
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
      toValue: 0.96,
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
    <Animated.View style={[styles.actionChipOuter, { transform: [{ scale }] }]}>
      <Pressable
        android_ripple={{ color: "rgba(148,163,184,0.2)", borderless: true }}
        style={[styles.actionChip, { backgroundColor: color }]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.actionChipIcon}>{icon}</Text>
        <Text style={styles.actionChipLabel}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function AdminUserDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const userId = params.id;
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const profileAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/users/${userId}`);
      setData(res.data);
      Animated.stagger(150, [
        Animated.timing(profileAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(statsAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (e) {
      console.log("Admin user detail error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [userId]);

  const onRefresh = useCallback(() => {
    profileAnim.setValue(0);
    statsAnim.setValue(0);
    load();
  }, [userId]);

  if (!data) {
    return (
      <View style={styles.loadingRoot}>
        <Text style={{ color: "#6B7280" }}>Loading student...</Text>
      </View>
    );
  }

  const { user, stats, quizResults } = data;
  const collegeName =
    user.collegeName || user.college || "Your institute name";

  const profileTranslate = profileAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });
  const statsTranslate = statsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to admin home</Text>
        </Pressable>

        {/* Profile card */}
        <Animated.View
          style={{
            opacity: profileAnim,
            transform: [{ translateY: profileTranslate }],
          }}
        >
          <LinearGradient
            colors={["#EFF6FF", "#F5F3FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileCard}
          >
            <View style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>
                {user.name?.charAt(0)?.toUpperCase() || "S"}
              </Text>
            </View>
            <Text style={styles.profileName}>{user.name}</Text>
            <Text style={styles.profileCollege}>{collegeName}</Text>
            <Text style={styles.profileMeta}>Roll #{user.rollNumber}</Text>
            <Text style={styles.profileMeta}>{user.email}</Text>
            <Text style={styles.profileMeta}>
              {user.degree} · {user.branch} · Year {user.year}
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Stats */}
        <Animated.View
          style={{
            opacity: statsAnim,
            transform: [{ translateY: statsTranslate }],
          }}
        >
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Tasks</Text>
              <Text style={styles.statValue}>{stats.tasksCount}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Notes</Text>
              <Text style={styles.statValue}>{stats.notesCount}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Events</Text>
              <Text style={styles.statValue}>{stats.eventsCount}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Assignments</Text>
              <Text style={styles.statValue}>{stats.assignmentsCount}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Quizzes</Text>
              <Text style={styles.statValue}>{stats.quizzesAttempted}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Per-student actions */}
        <Text style={styles.sectionTitle}>Create for this student</Text>
        <Text style={styles.sectionHint}>
          These items will be assigned only to {user.name}.
        </Text>

        <View style={styles.chipsRow}>
          <SmallAction
            label="Task"
            icon="✅"
            color="#DBEAFE"
            onPress={() =>
              router.push({
                pathname: "/admin-create-task-user",
                params: { id: user._id },
              } as never)
            }
          />
          <SmallAction
            label="Event"
            icon="📅"
            color="#FEF3C7"
            onPress={() =>
              router.push({
                pathname: "/admin-create-event-user",
                params: { id: user._id },
              } as never)
            }
          />
        </View>
        <View style={styles.chipsRow}>
          <SmallAction
            label="Assignment"
            icon="📚"
            color="#E0F2FE"
            onPress={() =>
              router.push({
                pathname: "/admin-create-assignment-user",
                params: { id: user._id },
              } as never)
            }
          />
        </View>
        <View style={styles.chipsRow}>
          <SmallAction
            label="Quiz"
            icon="❓"
            color="#FEE2E2"
            onPress={() =>
              router.push({
                pathname: "/admin-create-quiz-user",
                params: { id: user._id },
              } as never)
            }
          />
        </View>
        <View style={styles.chipsRow}>
          <SmallAction
            label="Activity"
            icon="🔔"
            color="#F3E8FF"
            onPress={() =>
              router.push({
                pathname: "/admin-create-activity",
                params: { id: user._id },
              } as never)
            }
          />
        </View>

        {/* Quiz history */}
        <Text style={styles.sectionTitle}>Quiz history</Text>
        {quizResults.length === 0 && (
          <Text style={styles.emptyQuiz}>No quizzes attempted yet.</Text>
        )}
        {quizResults.map((r: any) => (
          <View key={r._id} style={styles.quizCard}>
            <Text style={styles.quizTitle}>{r.quiz?.title}</Text>
            <Text style={styles.quizMeta}>
              Score {r.score}/{r.totalQuestions} ·{" "}
              {new Date(r.createdAt).toLocaleString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F9FAFB" },
  loadingRoot: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  backText: {
    color: "#6B7280",
    fontSize: 13,
    marginBottom: 10,
  },
  profileCard: {
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
    elevation: 4,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  profileAvatarText: {
    color: "#1D4ED8",
    fontWeight: "800",
    fontSize: 22,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  profileCollege: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  profileMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    columnGap: 10,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 2,
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginTop: 16,
  },
  sectionHint: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: "row",
    columnGap: 10,
    marginBottom: 8,
  },
  actionChipOuter: {
    flex: 1,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  actionChipIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  actionChipLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  emptyQuiz: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
    marginTop: 4,
  },
  quizCard: {
    borderRadius: 14,
    padding: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 8,
  },
  quizTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  quizMeta: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
});
