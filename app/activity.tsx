// app/activity.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated,
} from "react-native";
import { fetchActivity } from "../src/services/activityService";

type ActivityItem = {
  _id: string;
  type: "task" | "note" | "event" | "system";
  verb: "created" | "updated" | "deleted" | "uploaded" | "announcement";
  title: string;
  message?: string;
  createdAt: string;
  actor?: { _id: string; name: string; role: string };
  isRead?: boolean;
};

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleString();
}

function getMetaForType(type: ActivityItem["type"]) {
  switch (type) {
    case "task":
      return { icon: "✅", color: "#DCFCE7" };
    case "note":
      return { icon: "📝", color: "#E0F2FE" };
    case "event":
      return { icon: "📅", color: "#FDE68A" };
    case "system":
    default:
      return { icon: "🔔", color: "#F3E8FF" };
  }
}

function getVerbLabel(verb: ActivityItem["verb"]) {
  switch (verb) {
    case "created":
      return "created";
    case "updated":
      return "updated";
    case "deleted":
      return "deleted";
    case "uploaded":
      return "uploaded";
    case "announcement":
      return "announcement";
    default:
      return verb;
  }
}

export default function ActivityScreen() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(false);

  const introAnim = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchActivity();
      setItems(data || []);
      introAnim.setValue(0);
      Animated.timing(introAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log("Load activity error", e);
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

  return (
    <View style={styles.root}>
      {/* subtle bg */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
      >
        <Text style={styles.heading}>Notifications 🔔</Text>
        <Text style={styles.subHeading}>
          See what changed in your tasks, notes and events.
        </Text>

        <Animated.View
          style={{ opacity: introAnim, transform: [{ translateY }] }}
        >
          {items.map((item, index) => {
            const meta = getMetaForType(item.type);
            const isNew = !item.isRead; // optional: backend field
            const delay = index * 40;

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
                key={item._id}
                style={[
                  styles.card,
                  { transform: [{ translateY: rowTranslate }] },
                ]}
              >
                <View style={styles.cardHeaderRow}>
                  <View
                    style={[
                      styles.typeBadge,
                      { backgroundColor: meta.color },
                    ]}
                  >
                    <Text style={styles.typeIcon}>{meta.icon}</Text>
                    <Text style={styles.typeLabel}>
                      {item.type.charAt(0).toUpperCase() +
                        item.type.slice(1)}
                    </Text>
                  </View>
                  {isNew && (
                    <View style={styles.newDotWrapper}>
                      <View style={styles.newDot} />
                      <Text style={styles.newText}>New</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.cardTitle}>{item.title}</Text>

                {item.message ? (
                  <Text style={styles.cardMessage} numberOfLines={3}>
                    {item.message}
                  </Text>
                ) : null}

                <View style={styles.cardFooter}>
                  <Text style={styles.cardMeta}>
                    {item.actor?.name || "System"} ·{" "}
                    {getVerbLabel(item.verb)} · {formatTime(item.createdAt)}
                  </Text>
                </View>
              </Animated.View>
            );
          })}

          {!items.length && !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>All caught up</Text>
              <Text style={styles.emptyText}>
                You have no recent activity yet.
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
    paddingBottom: 32,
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
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    padding: 14,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#111827",
  },
  newDotWrapper: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 4,
  },
  newDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#22C55E",
  },
  newText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#16A34A",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  cardMessage: {
    fontSize: 12,
    color: "#4B5563",
    marginBottom: 6,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardMeta: {
    fontSize: 11,
    color: "#9CA3AF",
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
});
