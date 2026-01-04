// app/assignments.tsx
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
  description?: string;
  subject?: string;
  type: "theory" | "practical" | "coding";
  dueDate: string;
  course?: string;
  createdAt: string;
  fileUrl?: string;
  resourceLink?: string;
  solutionUrl?: string;
};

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

function formatDate(d: string) {
  return new Date(d).toLocaleDateString();
}

export default function AssignmentsScreen() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);

  const introAnim = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/assignments");
      setAssignments(res.data || []);
      introAnim.setValue(0);
      Animated.timing(introAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log("Load assignments error", e);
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
        <Text style={styles.heading}>Assignments 📚</Text>
        <Text style={styles.subHeading}>
          All upcoming theory, practical and coding work from your faculty.
        </Text>

        <Animated.View
          style={{ opacity: introAnim, transform: [{ translateY }] }}
        >
          {assignments.map((a, index) => {
            const meta = getTypeMeta(a.type);
            const isOverdue = new Date(a.dueDate) < now;
            const delay = index * 35;
            const rowAnim = new Animated.Value(0);
            Animated.timing(rowAnim, {
              toValue: 1,
              duration: 200,
              delay,
              useNativeDriver: true,
            }).start();

            const rowTranslate = rowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [6, 0],
            });

            return (
              <Animated.View
                key={a._id}
                style={[styles.cardOuter, { transform: [{ translateY: rowTranslate }] }]}
              >
                <Pressable
                  android_ripple={{
                    color: "rgba(209,213,219,0.4)",
                    borderless: false,
                  }}
                  style={styles.card}
                  onPress={() =>
                    router.push({
                      pathname: "/assignment-detail",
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

                  {a.subject ? (
                    <Text style={styles.cardSubject}>{a.subject}</Text>
                  ) : null}

                  {a.course ? (
                    <Text style={styles.cardCourse}>{a.course}</Text>
                  ) : null}

                  {a.description ? (
                    <Text style={styles.cardDescription} numberOfLines={2}>
                      {a.description}
                    </Text>
                  ) : null}

                  <View style={styles.footerRow}>
                    {a.dueDate && (
                      <Text
                        style={[
                          styles.cardDue,
                          isOverdue && styles.cardDueOverdue,
                        ]}
                      >
                        Due {formatDate(a.dueDate)}
                        {isOverdue ? " · Overdue" : ""}
                      </Text>
                    )}
                    <Text style={styles.cardMeta}>
                      Posted {formatDate(a.createdAt)}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}

          {assignments.length === 0 && !loading && (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No assignments yet</Text>
              <Text style={styles.emptyText}>
                Once your faculty publishes assignments, they will appear here.
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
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
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#DBEAFE",
    opacity: 0.6,
  },
  bgBottom: {
    position: "absolute",
    bottom: -100,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#FEF3C7",
    opacity: 0.6,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 100,
    paddingBottom: 40,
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
  cardOuter: {
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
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
    marginBottom: 4,
    alignItems: "center",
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
    textTransform: "capitalize",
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
  cardDescription: {
    fontSize: 12,
    color: "#4B5563",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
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
});
