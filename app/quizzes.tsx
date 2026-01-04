// E:\CampusFlow\campusflow-mobile\app\quizzes.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";

// Helpers: UTC → IST, 12-hour display
function toIST(dateStr: string) {
  const d = new Date(dateStr);
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  return new Date(utc + 330 * 60000); // IST (UTC+5:30)
}

function fmtDateTime(d: string) {
  const date = toIST(d);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hourStr = String(hours).padStart(2, "0");

  return `${day}/${month}/${year} ${hourStr}:${minutes} ${ampm}`;
}

function getQuizStatus(q: any) {
  const nowIst = toIST(new Date().toISOString());
  const start = toIST(q.startTime);
  const end = toIST(q.endTime);

  if (nowIst < start) return "UPCOMING";
  if (nowIst > end) return "ENDED";
  return "LIVE";
}

function AnimatedQuizCard({
  quiz,
  onPress,
}: {
  quiz: any;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const status = getQuizStatus(quiz);

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const statusColor =
    status === "LIVE"
      ? "#16A34A"
      : status === "UPCOMING"
      ? "#D97706"
      : "#6B7280";
  const statusBg =
    status === "LIVE"
      ? "#DCFCE7"
      : status === "UPCOMING"
      ? "#FEF3C7"
      : "#E5E7EB";

  return (
    <Animated.View
      style={{
        transform: [{ scale }],
        marginBottom: 12,
      }}
    >
      <Pressable
        style={styles.card}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {quiz.title}
            </Text>
            {quiz.subject && (
              <Text style={styles.cardSubject}>{quiz.subject}</Text>
            )}
          </View>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: statusBg,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: statusColor,
                },
              ]}
            >
              {status === "LIVE"
                ? "Live"
                : status === "UPCOMING"
                ? "Upcoming"
                : "Ended"}
            </Text>
          </View>
        </View>

        {quiz.description && (
          <Text style={styles.cardDescription} numberOfLines={2}>
            {quiz.description}
          </Text>
        )}

        <View style={styles.cardMetaRow}>
          <Text style={styles.cardMeta}>
            📅 {fmtDateTime(quiz.startTime)} (IST)
          </Text>
          <Text style={styles.cardMeta}>⏱️ {quiz.durationMinutes}m</Text>
        </View>

        <View style={styles.actionHint}>
          <Text style={styles.actionHintText}>
            {status === "LIVE"
              ? "Tap to attempt →"
              : status === "UPCOMING"
              ? "Available soon"
              : "Ended"}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function QuizzesScreen() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const headerScale = useRef(new Animated.Value(0.95)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quizzes");
      setQuizzes(res.data || []);
    } catch (e: any) {
      console.log("Load quizzes error", e?.response?.data || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    Animated.spring(headerScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 15,
      bounciness: 8,
    }).start();
  }, []);

  const handleQuizPress = async (quizId: string) => {
    try {
      const res = await api.get(`/quizzes/${quizId}/attempt`);

      if (res.data.existingResult?.status === "submitted") {
        router.push({
          pathname: "/quiz-result",
          params: { id: quizId },
        } as never);
      } else {
        router.push({
          pathname: "/quiz-attempt",
          params: { id: quizId },
        } as never);
      }
    } catch (e: any) {
      const status = e?.response?.data?.status;
      console.log("Check quiz status error", status);

      if (status === "UPCOMING" || status === "ENDED") {
        router.push({
          pathname: "/quiz-attempt",
          params: { id: quizId },
        } as never);
      } else {
        console.log("Check quiz error", e?.response?.data || e.message);
      }
    }
  };

  const liveCount = quizzes.filter((q) => getQuizStatus(q) === "LIVE").length;
  const upcomingCount = quizzes.filter(
    (q) => getQuizStatus(q) === "UPCOMING"
  ).length;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.header,
            {
              transform: [{ scale: headerScale }],
            },
          ]}
        >
          <Text style={styles.heading}>Quizzes</Text>
          <Text style={styles.subHeading}>
            Join quizzes scheduled by your faculty.
          </Text>
        </Animated.View>

        {quizzes.length > 0 && (
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Live</Text>
              <Text style={[styles.statValue, { color: "#16A34A" }]}>
                {liveCount}
              </Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Upcoming</Text>
              <Text style={[styles.statValue, { color: "#D97706" }]}>
                {upcomingCount}
              </Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Total</Text>
              <Text style={[styles.statValue, { color: "#2563EB" }]}>
                {quizzes.length}
              </Text>
            </View>
          </View>
        )}

        {quizzes.length > 0 ? (
          <>
            {quizzes.filter((q) => getQuizStatus(q) === "LIVE").length > 0 && (
              <>
                <Text style={styles.sectionTitle}>🔴 Live Now</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "LIVE")
                  .map((q) => (
                    <AnimatedQuizCard
                      key={q._id}
                      quiz={q}
                      onPress={() => handleQuizPress(q._id)}
                    />
                  ))}
              </>
            )}

            {quizzes.filter((q) => getQuizStatus(q) === "UPCOMING").length >
              0 && (
              <>
                <Text style={styles.sectionTitle}>⏰ Upcoming</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "UPCOMING")
                  .map((q) => (
                    <AnimatedQuizCard
                      key={q._id}
                      quiz={q}
                      onPress={() => handleQuizPress(q._id)}
                    />
                  ))}
              </>
            )}

            {quizzes.filter((q) => getQuizStatus(q) === "ENDED").length > 0 && (
              <>
                <Text style={styles.sectionTitle}>✓ Ended</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "ENDED")
                  .map((q) => (
                    <AnimatedQuizCard
                      key={q._id}
                      quiz={q}
                      onPress={() => handleQuizPress(q._id)}
                    />
                  ))}
              </>
            )}
          </>
        ) : !loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No quizzes scheduled</Text>
            <Text style={styles.emptyText}>
              When your faculty publishes a quiz, it will appear here. Check
              back soon!
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
  content: {
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  heading: { fontSize: 26, fontWeight: "800", color: "#111827" },
  subHeading: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    columnGap: 8,
    marginBottom: 24,
  },
  statPill: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
    marginTop: 4,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  cardSubject: {
    fontSize: 12,
    color: "#2563EB",
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  cardDescription: {
    fontSize: 12,
    color: "#4B5563",
    marginBottom: 8,
    lineHeight: 16,
  },
  cardMetaRow: {
    flexDirection: "row",
    columnGap: 12,
    marginBottom: 8,
  },
  cardMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  actionHint: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "#F0F9FF",
  },
  actionHintText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#2563EB",
  },
  empty: {
    marginTop: 60,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    paddingHorizontal: 24,
  },
});
