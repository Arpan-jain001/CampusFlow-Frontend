// app/admin-all-assignments.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";

type Assignment = {
  _id: string;
  title: string;
  subject?: string;
  type: "theory" | "practical" | "coding";
  dueDate: string;
  course?: string;
  createdAt: string;
  targetUserId?: string;
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString();
}

function getTypeMeta(type: Assignment["type"]) {
  switch (type) {
    case "practical":
      return { label: "Practical", color: "#FEF3C7" };
    case "coding":
      return { label: "Coding", color: "#DBEAFE" };
    case "theory":
    default:
      return { label: "Theory", color: "#E0F2FE" };
  }
}

export default function AdminAllAssignmentsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);

  const introAnim = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/assignments");
      setItems(res.data || []);
      introAnim.setValue(0);
      Animated.timing(introAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log("Admin load assignments error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const translateY = introAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  const now = new Date();

  return (
    <View style={styles.root}>
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Assignments overview</Text>
        <Text style={styles.subHeading}>
          Tap an assignment to see submitted and pending students, and upload
          solutions.
        </Text>

        <Animated.View
          style={{ opacity: introAnim, transform: [{ translateY }] }}
        >
          {items.map((a, index) => {
            const meta = getTypeMeta(a.type);
            const isOverdue = new Date(a.dueDate) < now;
            const isPerStudent = !!a.targetUserId;

            const rowAnim = new Animated.Value(0);
            Animated.timing(rowAnim, {
              toValue: 1,
              duration: 220,
              delay: index * 30,
              useNativeDriver: true,
            }).start();

            const rowTranslate = rowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            });

            return (
              <Animated.View
                key={a._id}
                style={[
                  styles.cardOuter,
                  { transform: [{ translateY: rowTranslate }] },
                ]}
              >
                <Pressable
                  android_ripple={{
                    color: "rgba(209,213,219,0.4)",
                    borderless: false,
                  }}
                  style={styles.card}
                  onPress={() =>
                    router.push({
                      pathname: "/admin-assignment-submissions",
                      params: { id: a._id },
                    } as never)
                  }
                >
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {a.title}
                    </Text>
                    <View
                      style={[
                        styles.typeBadge,
                        { backgroundColor: meta.color },
                      ]}
                    >
                      <Text style={styles.typeBadgeText}>{meta.label}</Text>
                    </View>
                  </View>

                  <View style={styles.chipRow}>
                    <View
                      style={[
                        styles.scopeChip,
                        isPerStudent && { backgroundColor: "#FEF3C7" },
                      ]}
                    >
                      <Text
                        style={[
                          styles.scopeChipText,
                          isPerStudent && { color: "#92400E" },
                        ]}
                      >
                        {isPerStudent ? "Per‑student assignment" : "Global"}
                      </Text>
                    </View>
                  </View>

                  {a.subject ? (
                    <Text style={styles.cardSubject}>{a.subject}</Text>
                  ) : null}

                  {a.course ? (
                    <Text style={styles.cardCourse}>{a.course}</Text>
                  ) : null}

                  <View style={styles.footerRow}>
                    <Text
                      style={[
                        styles.cardDue,
                        isOverdue && styles.cardDueOverdue,
                      ]}
                    >
                      Due {formatDate(a.dueDate)}
                      {isOverdue ? " · Overdue" : ""}
                    </Text>
                    <Text style={styles.cardMeta}>
                      Created {formatDate(a.createdAt)}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}

          {!items.length && !loading && (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No assignments yet</Text>
              <Text style={styles.emptyText}>
                Create a new assignment from the admin home screen first.
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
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
    backgroundColor: "#F9A8D4",
    opacity: 0.6,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  subHeading: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 18,
  },
  cardOuter: {
    borderRadius: 20,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
  },
  card: {
    borderRadius: 20,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },
  typeBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#111827",
  },
  chipRow: {
    flexDirection: "row",
    marginBottom: 4,
    marginTop: 2,
  },
  scopeChip: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: "#E0F2FE",
  },
  scopeChipText: {
    fontSize: 11,
    color: "#1D4ED8",
    fontWeight: "500",
  },
  cardSubject: {
    fontSize: 12,
    color: "#2563EB",
    marginBottom: 2,
  },
  cardCourse: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 4,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  cardDue: {
    fontSize: 12,
    color: "#DC2626",
    fontWeight: "500",
  },
  cardDueOverdue: {
    color: "#B91C1C",
  },
  cardMeta: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  empty: {
    marginTop: 40,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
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
});
