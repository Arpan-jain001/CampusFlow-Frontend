// app/admin-all-notes.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
  Linking,
  Alert,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";

type Note = {
  _id: string;
  title: string;
  description?: string;
  fileUrl: string;
  tags?: string[];
  uploadedBy?: { _id: string; name: string; email: string; role: string };
  uploadedByRole?: "user" | "admin";
  visibility?: "user" | "global";
};

export default function AdminAllNotesScreen() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const introAnim = useRef(new Animated.Value(0)).current;

  const loadNotes = async (q?: string) => {
    try {
      setLoading(true);
      // admin ke liye special endpoint jisme sab notes aayenge
      const res = await api.get("/notes/admin/notes", {
        params: q ? { q } : undefined,
      });
      setNotes(res.data);
      introAnim.setValue(0);
      Animated.timing(introAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } catch (e: any) {
      console.log(
        "Admin load all notes error",
        e?.response?.data || e.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const onSearch = () => {
    loadNotes(search.trim() || undefined);
  };

  const handleOpenPdf = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (e) {
      console.log("Open pdf error", e);
    }
  };

  const handleDelete = (note: Note) => {
    Alert.alert(
      "Delete note",
      `Are you sure you want to delete “${note.title}”?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/notes/${note._id}`);
              setNotes((prev) => prev.filter((n) => n._id !== note._id));
            } catch (e: any) {
              console.log(
                "Admin delete note error",
                e?.response?.data || e.message
              );
              Alert.alert(
                "Error",
                e?.response?.data?.message || "Could not delete note."
              );
            }
          },
        },
      ]
    );
  };

  const listTranslate = introAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => loadNotes(search.trim() || undefined)}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to admin</Text>
        </Pressable>

        <Text style={styles.heading}>All notes 🗂️</Text>
        <Text style={styles.subHeading}>
          View and manage every note uploaded by students and admins.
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

        <Animated.View
          style={{ opacity: introAnim, transform: [{ translateY: listTranslate }] }}
        >
          {notes.map((note) => {
            const isAdminNote =
              note.uploadedByRole === "admin" ||
              note.uploadedBy?.role === "admin" ||
              note.visibility === "global";

            const uploaderName =
              note.uploadedBy?.name || (isAdminNote ? "Admin" : "Student");
            const uploaderEmail = note.uploadedBy?.email;

            return (
              <Animated.View
                key={note._id}
                style={[styles.card, isAdminNote && styles.adminCard]}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{note.title}</Text>
                    <View style={styles.chipRow}>
                      <View
                        style={[
                          styles.uploaderChip,
                          isAdminNote && styles.adminChipBg,
                        ]}
                      >
                        <Text
                          style={[
                            styles.uploaderChipText,
                            isAdminNote && styles.adminChipText,
                          ]}
                        >
                          {isAdminNote ? "Admin note" : "Student note"}
                        </Text>
                      </View>
                      <Text style={styles.uploaderName}>{uploaderName}</Text>
                    </View>
                    {uploaderEmail && (
                      <Text style={styles.uploaderEmail}>{uploaderEmail}</Text>
                    )}
                  </View>

                  <Pressable
                    style={styles.deletePill}
                    onPress={() => handleDelete(note)}
                  >
                    <Text style={styles.deletePillText}>Delete</Text>
                  </Pressable>
                </View>

                {note.description ? (
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {note.description}
                  </Text>
                ) : null}

                <View style={styles.cardFooter}>
                  <Pressable
                    style={styles.viewButton}
                    onPress={() => handleOpenPdf(note.fileUrl)}
                  >
                    <Text style={styles.viewButtonText}>View PDF</Text>
                  </Pressable>
                  {note.tags && note.tags.length > 0 && (
                    <View style={styles.tagsRow}>
                      {note.tags.slice(0, 3).map((tag) => (
                        <View key={tag} style={styles.tagChip}>
                          <Text style={styles.tagChipText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </Animated.View>
            );
          })}

          {notes.length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No notes found</Text>
              <Text style={styles.emptyText}>
                Notes uploaded by students and admins will appear here.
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 28,
  },
  backText: {
    color: "#6B7280",
    fontSize: 13,
    marginBottom: 8,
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
  card: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  adminCard: {
    borderColor: "#C7D2FE",
    backgroundColor: "#F9FAFF",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    columnGap: 6,
  },
  uploaderChip: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#E5E7EB",
  },
  uploaderChipText: {
    fontSize: 10,
    color: "#4B5563",
    fontWeight: "500",
  },
  adminChipBg: {
    backgroundColor: "#EEF2FF",
  },
  adminChipText: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  uploaderName: {
    fontSize: 11,
    color: "#4B5563",
  },
  uploaderEmail: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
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
  cardFooter: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  viewButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#E0F2FE",
  },
  viewButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0369A1",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    maxWidth: "60%",
    justifyContent: "flex-end",
  },
  tagChip: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#F3F4F6",
  },
  tagChipText: {
    fontSize: 10,
    color: "#4B5563",
  },
  emptyState: {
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
