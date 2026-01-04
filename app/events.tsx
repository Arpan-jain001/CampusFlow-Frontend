// app/events.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { fetchEvents, deleteEvent } from "../src/services/eventService";
import { getAuth } from "../src/auth/storage";

type EventType = "exam" | "assignment" | "meetup" | "other";

type Event = {
  _id: string;
  title: string;
  description?: string;
  type: EventType;
  dateTime: string;
  location?: string;
  uploadedBy?: { _id: string; name: string; role: string };
  uploadedByRole?: "user" | "admin";
};

function formatDateTime(dt: string) {
  const d = new Date(dt);
  return d.toLocaleString();
}

export default function EventsScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [myId, setMyId] = useState<string | null>(null);
  const [myRole, setMyRole] = useState<"user" | "admin" | null>(null);

  useEffect(() => {
    (async () => {
      const { user } = await getAuth();
      if (user?.id) setMyId(user.id);
      if (user?.role === "admin" || user?.role === "user") {
        setMyRole(user.role);
      }
    })();
  }, []);

  const loadEvents = async (q?: string) => {
    try {
      setLoading(true);
      const data = await fetchEvents(q);
      setEvents(data);
    } catch (e) {
      console.log("Load events error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const onSearch = () => {
    loadEvents(search.trim() || undefined);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e._id !== id));
    } catch (e: any) {
      console.log("Delete event error", e?.response?.data || e.message);
    }
  };

  // grouping
  const now = new Date();
  const todayStr = now.toISOString().substring(0, 10);

  const todayEvents: Event[] = [];
  const weekEvents: Event[] = [];
  const laterEvents: Event[] = [];

  events.forEach((ev) => {
    const d = new Date(ev.dateTime);
    const dateStr = d.toISOString().substring(0, 10);

    const diffDays = Math.floor(
      (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (dateStr === todayStr) {
      todayEvents.push(ev);
    } else if (diffDays > 0 && diffDays <= 7) {
      weekEvents.push(ev);
    } else if (diffDays > 7 || dateStr < todayStr) {
      laterEvents.push(ev);
    }
  });

  const renderSection = (title: string, data: Event[]) => {
    if (!data.length) return null;
    return (
      <View style={{ marginTop: 16 }}>
        <Text style={styles.sectionHeading}>{title}</Text>
        {data.map((ev) => {
          const isMine =
            myId && ev.uploadedBy && ev.uploadedBy._id === myId;
          const isAdmin = myRole === "admin";
          const uploaderLabel =
            ev.uploadedByRole === "admin" || ev.uploadedBy?.role === "admin"
              ? "Admin"
              : ev.uploadedBy?.name || "Student";

          const isExpired = new Date(ev.dateTime) < now;
          const canDelete = isAdmin || isMine;

          return (
            <View key={ev._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{ev.title}</Text>
                  <Text style={styles.cardSubtitle}>
                    {uploaderLabel} · {ev.type}
                  </Text>
                  <Text style={styles.cardDate}>
                    {formatDateTime(ev.dateTime)}
                  </Text>
                  {ev.location ? (
                    <Text style={styles.cardLocation}>{ev.location}</Text>
                  ) : null}
                  {isExpired && (
                    <View style={styles.expiredChip}>
                      <Text style={styles.expiredChipText}>Expired</Text>
                    </View>
                  )}
                </View>
                {canDelete && (
                  <Pressable
                    style={styles.deletePill}
                    onPress={() => handleDelete(ev._id)}
                  >
                    <Text style={styles.deletePillText}>Delete</Text>
                  </Pressable>
                )}
              </View>

              {ev.description ? (
                <Text style={styles.cardDescription} numberOfLines={2}>
                  {ev.description}
                </Text>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => loadEvents(search.trim() || undefined)}
          />
        }
      >
        <Text style={styles.heading}>Events 📅</Text>
        <Text style={styles.subHeading}>
          Exams, assignments and campus happenings at a glance.
        </Text>

        <View style={styles.searchRow}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by title..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={onSearch}
          />
          <Pressable style={styles.searchButton} onPress={onSearch}>
            <Text style={styles.searchButtonText}>Search</Text>
          </Pressable>
        </View>

        {renderSection("Today", todayEvents)}
        {renderSection("This week", weekEvents)}
        {renderSection("Later / Past", laterEvents)}

        {!events.length && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No events yet</Text>
            <Text style={styles.emptyText}>
              Add your first exam, assignment or meetup to the calendar.
            </Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => router.push("/add-event" as never)}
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
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: "row",
    marginBottom: 16,
    columnGap: 8,
  },
  searchInput: {
    flex: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  searchButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  searchButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 13,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  cardDate: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 4,
  },
  cardLocation: {
    fontSize: 12,
    color: "#2563EB",
    marginTop: 2,
  },
  expiredChip: {
    marginTop: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#FEE2E2",
  },
  expiredChipText: {
    fontSize: 10,
    color: "#B91C1C",
    fontWeight: "600",
  },
  deletePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#FEE2E2",
    marginLeft: 8,
  },
  deletePillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#B91C1C",
  },
  cardDescription: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 4,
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
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 16,
    elevation: 10,
  },
  fabPlus: {
    fontSize: 30,
    color: "#F9FAFB",
    marginTop: -2,
  },
});
