// app/admin-all-quizzes.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Alert,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";


type Quiz = {
  _id: string;
  title: string;
  subject?: string;
  description?: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  questions: any[];
};


function getQuizStatus(q: Quiz) {
  const now = new Date();
  const start = new Date(q.startTime);
  const end = new Date(q.endTime);
  if (now < start) return "UPCOMING";
  if (now > end) return "ENDED";
  return "LIVE";
}


function fmtDateTime(d: string) {
  const date = new Date(d);
  
  // Get local date and time components
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}


function AdminQuizCard({
  quiz,
  onMonitor,
  onDelete,
}: {
  quiz: Quiz;
  onMonitor: () => void;
  onDelete: () => void;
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
      <View style={styles.card}>
        <Pressable
          style={styles.cardContent}
          onPress={onMonitor}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
        >
          <View style={styles.cardHeader}>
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
                {status}
              </Text>
            </View>
          </View>


          {quiz.description && (
            <Text style={styles.cardDescription} numberOfLines={2}>
              {quiz.description}
            </Text>
          )}


          <View style={styles.cardMeta}>
            <Text style={styles.metaText}>
              📅 Starts: {fmtDateTime(quiz.startTime)}
            </Text>
            <Text style={styles.metaText}>
              ⏱️ Duration: {quiz.durationMinutes} min
            </Text>
            <Text style={styles.metaText}>
              ❓ Questions: {quiz.questions?.length || 0}
            </Text>
          </View>
        </Pressable>


        <View style={styles.cardActions}>
          <Pressable
            style={[styles.actionButton, styles.monitorButton]}
            onPress={onMonitor}
          >
            <Text style={styles.monitorButtonText}>Monitor</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={onDelete}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}


export default function AdminAllQuizzesScreen() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);


  const headerScale = useRef(new Animated.Value(0.95)).current;


  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/quizzes/admin");
      setQuizzes(res.data || []);
    } catch (err: any) {
      console.log("Admin load quizzes error", err?.response?.data || err.message);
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


  const handleDelete = (quizId: string, title: string) => {
    Alert.alert(
      "Delete quiz",
      `Are you sure you want to delete "${title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/quizzes/${quizId}`);
              setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
              Alert.alert("Deleted", "Quiz has been deleted.");
            } catch (err: any) {
              console.log("Delete quiz error", err?.response?.data || err.message);
              Alert.alert(
                "Error",
                err?.response?.data?.message || "Could not delete quiz."
              );
            }
          },
        },
      ]
    );
  };


  const liveCount = quizzes.filter((q) => getQuizStatus(q) === "LIVE").length;
  const upcomingCount = quizzes.filter((q) => getQuizStatus(q) === "UPCOMING").length;
  const endedCount = quizzes.filter((q) => getQuizStatus(q) === "ENDED").length;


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
          <Text style={styles.heading}>All quizzes</Text>
          <Text style={styles.subHeading}>
            Monitor live attempts and results for every quiz.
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
              <Text style={styles.statLabel}>Ended</Text>
              <Text style={[styles.statValue, { color: "#6B7280" }]}>
                {endedCount}
              </Text>
            </View>
          </View>
        )}


        <View style={styles.actionRow}>
          <Pressable
            style={styles.createButton}
            onPress={() => router.push("/admin-create-quiz-global" as never)}
          >
            <Text style={styles.createButtonText}>+ Create for all</Text>
          </Pressable>
        </View>


        {quizzes.length > 0 ? (
          <>
            {quizzes
              .filter((q) => getQuizStatus(q) === "LIVE")
              .length > 0 && (
              <>
                <Text style={styles.sectionTitle}>🔴 Live Now</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "LIVE")
                  .map((q) => (
                    <AdminQuizCard
                      key={q._id}
                      quiz={q}
                      onMonitor={() =>
                        router.push({
                          pathname: "/admin-quiz-monitor",
                          params: { id: q._id },
                        } as never)
                      }
                      onDelete={() => handleDelete(q._id, q.title)}
                    />
                  ))}
              </>
            )}


            {quizzes
              .filter((q) => getQuizStatus(q) === "UPCOMING")
              .length > 0 && (
              <>
                <Text style={styles.sectionTitle}>⏰ Upcoming</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "UPCOMING")
                  .map((q) => (
                    <AdminQuizCard
                      key={q._id}
                      quiz={q}
                      onMonitor={() =>
                        router.push({
                          pathname: "/admin-quiz-monitor",
                          params: { id: q._id },
                        } as never)
                      }
                      onDelete={() => handleDelete(q._id, q.title)}
                    />
                  ))}
              </>
            )}


            {quizzes
              .filter((q) => getQuizStatus(q) === "ENDED")
              .length > 0 && (
              <>
                <Text style={styles.sectionTitle}>✓ Ended</Text>
                {quizzes
                  .filter((q) => getQuizStatus(q) === "ENDED")
                  .map((q) => (
                    <AdminQuizCard
                      key={q._id}
                      quiz={q}
                      onMonitor={() =>
                        router.push({
                          pathname: "/admin-quiz-monitor",
                          params: { id: q._id },
                        } as never)
                      }
                      onDelete={() => handleDelete(q._id, q.title)}
                    />
                  ))}
              </>
            )}
          </>
        ) : !loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No quizzes created yet</Text>
            <Text style={styles.emptyText}>
              Create your first quiz to get started. Click "Create for all" to broadcast a quiz to all students.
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
    marginBottom: 16,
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
  actionRow: {
    marginBottom: 16,
  },
  createButton: {
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#2563EB",
    alignItems: "center",
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F9FAFB",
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
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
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
  },
    cardMeta: {
    flexDirection: "column",
    rowGap: 3,
  },
  metaText: {
    fontSize: 12,
    color: "#6B7280",
  },
  cardActions: {
    flexDirection: "row",
    columnGap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  monitorButton: {
    backgroundColor: "#DBEAFE",
  },
  monitorButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1D4ED8",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#DC2626",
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

