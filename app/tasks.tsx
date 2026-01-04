// app/tasks.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { fetchMyTasks } from "../src/services/taskService";
import { getAuth } from "../src/auth/storage";

type Task = {
  _id: string;
  title: string;
  description?: string;
  subject?: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  dueDate?: string;
  createdBy: string;
};

type StatusProps = {
  status: Task["status"];
};

function StatusBadge({ status }: StatusProps) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === "done") {
      opacity.setValue(1);
      return;
    }

    const base = status === "todo" ? 0.55 : 0.7;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: base,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
      opacity.setValue(1);
    };
  }, [status, opacity]);

  const map = {
    todo: { label: "To do", color: "#eab308", bg: "rgba(250,204,21,0.10)" },
    in_progress: {
      label: "In progress",
      color: "#0284c7",
      bg: "rgba(56,189,248,0.10)",
    },
    done: { label: "Done", color: "#16a34a", bg: "rgba(34,197,94,0.12)" },
  } as const;

  const cfg = map[status];

  return (
    <Animated.View
      style={[
        styles.statusBadge,
        { backgroundColor: cfg.bg, opacity },
      ]}
    >
      <View style={[styles.statusDot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.statusText, { color: cfg.color }]}>
        {cfg.label}
      </Text>
    </Animated.View>
  );
}

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await fetchMyTasks();
      setTasks(data);
      const { user } = await getAuth();
      setCurrentUserId(user?._id || user?.id || null);
    } catch (e) {
      console.log("Load tasks error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadTasks} />
        }
      >
        <Text style={styles.heading}>Your tasks</Text>
        <Text style={styles.subHeading}>
          Manage assignments, labs and todos in one place.
        </Text>

        {tasks.map((task) => (
          <Pressable
            key={task._id}
            style={({ pressed }) => [
              styles.card,
              pressed && { transform: [{ scale: 0.98 }], opacity: 0.95 },
            ]}
            onPress={() =>
              router.push({
                pathname: "/add-task",
                params: { id: task._id },
              } as never)
            }
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{task.title}</Text>
              <StatusBadge status={task.status} />
            </View>

            {currentUserId && task.createdBy !== currentUserId && (
              <View style={styles.adminChip}>
                <Text style={styles.adminChipText}>Admin task</Text>
              </View>
            )}

            {task.subject ? (
              <Text style={styles.cardSubject}>{task.subject}</Text>
            ) : null}
            {task.description ? (
              <Text style={styles.cardDescription} numberOfLines={2}>
                {task.description}
              </Text>
            ) : null}
          </Pressable>
        ))}

        {tasks.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyText}>
              Start by creating your first task for today.
            </Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => router.push("/add-task" as never)}
      >
        <Text style={styles.fabPlus}>＋</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 100,
    paddingBottom: 80,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  subHeading: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 20,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginRight: 8,
  },
  adminChip: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#FEE2E2",
    marginBottom: 4,
  },
  adminChipText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#B91C1C",
  },
  cardSubject: {
    fontSize: 12,
    color: "#2563EB",
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    marginRight: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "500",
  },
  emptyState: {
    marginTop: 40,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    paddingHorizontal: 24,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 28,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
    elevation: 10,
  },
  fabPlus: {
    fontSize: 30,
    color: "#F9FAFB",
    marginTop: -2,
  },
});
