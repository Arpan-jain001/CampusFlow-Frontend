// app/admin-quiz-monitor.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

type MonitorResponse = {
  quiz: {
    _id: string;
    title: string;
    subject?: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    questions: any[];
  };
  stats: {
    totalResults: number;
    inProgressCount: number;
    submittedCount: number;
  };
  inProgress: any[];
  submitted: any[];
};

function fmtDateTime(d: string) {
  return d.substring(0, 16).replace("T", " ");
}

function StudentRow({
  student,
  type,
}: {
  student: any;
  type: "in_progress" | "submitted";
}) {
  const isSubmitted = type === "submitted";

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.avatar,
          isSubmitted && styles.avatarSubmitted,
        ]}
      >
        <Text style={[styles.avatarText, isSubmitted && { color: "#15803D" }]}>
          {isSubmitted ? "✓" : student.user?.name?.charAt(0)?.toUpperCase() || "S"}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          {student.user?.name}
          {student.user?.rollNumber ? ` · Roll #${student.user.rollNumber}` : ""}
        </Text>
        <Text style={styles.email}>{student.user?.email}</Text>
        {isSubmitted ? (
          <>
            <Text style={styles.rowMeta}>
              Score: {student.score}/{student.totalQuestions}
            </Text>
            <Text style={styles.rowMetaSmall}>
              ✓ {student.correctCount} · ✗ {student.incorrectCount} · — {student.notAttemptedCount}
            </Text>
          </>
        ) : (
          <Text style={styles.rowMeta}>
            Started: {fmtDateTime(student.startedAt || student.createdAt)}
          </Text>
        )}
      </View>
    </View>
  );
}

export default function AdminQuizMonitorScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [data, setData] = useState<MonitorResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"inprogress" | "submitted">("inprogress");

  const load = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.get(`/quizzes/${id}/admin-monitor`);
      setData(res.data);
    } catch (e: any) {
      console.log("Admin quiz monitor error", e?.response?.data || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000); // Auto-refresh every 5 seconds
    return () => clearInterval(interval);
  }, [id]);

  if (!data) {
    return (
      <View style={styles.loadingRoot}>
        <Text>Loading monitor...</Text>
      </View>
    );
  }

  const { quiz, stats, inProgress, submitted } = data;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to all quizzes</Text>
        </Pressable>

        <Text style={styles.title}>{quiz.title}</Text>
        {quiz.subject && <Text style={styles.subject}>{quiz.subject}</Text>}

        <Text style={styles.meta}>
          📅 Starts: {fmtDateTime(quiz.startTime)}
        </Text>
        <Text style={styles.meta}>
          📅 Ends: {fmtDateTime(quiz.endTime)}
        </Text>
        <Text style={styles.meta}>⏱️ Duration: {quiz.durationMinutes} min</Text>
        <Text style={styles.meta}>❓ Questions: {quiz.questions?.length || 0}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>In Progress</Text>
            <Text style={[styles.statValue, { color: "#F59E0B" }]}>
              {stats.inProgressCount}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Submitted</Text>
            <Text style={[styles.statValue, { color: "#10B981" }]}>
              {stats.submittedCount}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={[styles.statValue, { color: "#2563EB" }]}>
              {stats.totalResults}
            </Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={[
              styles.tabChip,
              tab === "inprogress" && styles.tabChipActive,
            ]}
            onPress={() => setTab("inprogress")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "inprogress" && styles.tabTextActive,
              ]}
            >
              🔴 Live ({stats.inProgressCount})
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.tabChip,
              tab === "submitted" && styles.tabChipActive,
            ]}
            onPress={() => setTab("submitted")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "submitted" && styles.tabTextActive,
              ]}
            >
              ✓ Submitted ({stats.submittedCount})
            </Text>
          </Pressable>
        </View>

        {tab === "inprogress" ? (
          <View style={{ marginTop: 12 }}>
            {inProgress.length === 0 ? (
              <Text style={styles.emptyState}>
                No student is currently attempting this quiz.
              </Text>
            ) : (
              inProgress.map((student: any) => (
                <StudentRow
                  key={student._id}
                  student={student}
                  type="in_progress"
                />
              ))
            )}
          </View>
        ) : (
          <View style={{ marginTop: 12 }}>
            {submitted.length === 0 ? (
              <Text style={styles.emptyState}>
                No submissions yet. As students submit, they will appear here.
              </Text>
            ) : (
              submitted.map((student: any) => (
                <StudentRow
                  key={student._id}
                  student={student}
                  type="submitted"
                />
              ))
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
  loadingRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: { paddingHorizontal: 20, paddingTop: 80, paddingBottom: 40 },
  backText: { color: "#6B7280", fontSize: 13, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "800", color: "#111827" },
  subject: { fontSize: 13, color: "#2563EB", marginBottom: 8 },
  meta: { fontSize: 12, color: "#6B7280", marginBottom: 2 },
  statsRow: {
    flexDirection: "row",
    columnGap: 10,
    marginTop: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  statValue: { fontSize: 18, fontWeight: "700" },
  tabRow: {
    flexDirection: "row",
    columnGap: 8,
    marginBottom: 12,
  },
  tabChip: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 9,
    alignItems: "center",
    backgroundColor: "#E5E7EB",
  },
  tabChipActive: {
    backgroundColor: "#2563EB",
  },
  tabText: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#F9FAFB",
    fontWeight: "600",
  },
  emptyState: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    paddingVertical: 24,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarSubmitted: {
    backgroundColor: "#DCFCE7",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D4ED8",
  },
  name: { fontSize: 13, fontWeight: "600", color: "#111827" },
  email: { fontSize: 11, color: "#9CA3AF" },
  rowMeta: { fontSize: 12, color: "#4B5563", marginTop: 2 },
  rowMetaSmall: { fontSize: 11, color: "#9CA3AF", marginTop: 1 },
});
