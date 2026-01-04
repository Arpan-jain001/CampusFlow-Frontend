// app/notes.tsx
import React, { useEffect, useState } from "react";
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
} from "react-native";
import { useRouter } from "expo-router";
import { fetchNotes, deleteNote } from "../src/services/noteService";
import { getAuth } from "../src/auth/storage";

type Note = {
  _id: string;
  title: string;
  description?: string;
  fileUrl: string;
  tags?: string[];
  uploadedByRole?: "user" | "admin";
  uploadedBy?: { _id: string; name: string; role: string };
  visibility?: "user" | "global";
};

export default function NotesScreen() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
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

  const loadNotes = async (q?: string) => {
    try {
      setLoading(true);
      const data = await fetchNotes(q);
      setNotes(data);
    } catch (e) {
      console.log("Load notes error", e);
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

  const handleDelete = async (note: Note) => {
    const isAdmin = myRole === "admin";
    const isMine = myId && note.uploadedBy && note.uploadedBy._id === myId;
    const isAdminNote =
      note.uploadedByRole === "admin" || note.uploadedBy?.role === "admin";
    const isGlobal = note.visibility === "global";

    if (!isAdmin) {
      if (!isMine || isAdminNote || isGlobal) {
        Alert.alert(
          "Action not allowed",
          "You can't delete notes uploaded by admin or other students."
        );
        return;
      }
    }

    Alert.alert("Delete note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteNote(note._id);
            setNotes((prev) => prev.filter((n) => n._id !== note._id));
          } catch (e: any) {
            console.log("Delete note error", e?.response?.data || e.message);
            Alert.alert(
              "Error",
              e?.response?.data?.message || "Could not delete note."
            );
          }
        },
      },
    ]);
  };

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
      >
        <Text style={styles.heading}>Notes 📝</Text>
        <Text style={styles.subHeading}>
          Browse PDFs uploaded by admins and students.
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

        {notes.map((note) => {
          const isMine =
            myId && note.uploadedBy && note.uploadedBy._id === myId;
          const isAdminNote =
            note.uploadedByRole === "admin" ||
            note.uploadedBy?.role === "admin" ||
            note.visibility === "global";
          const uploaderLabel = isAdminNote
            ? "Admin note"
            : note.uploadedBy?.name || "Student note";

          const canShowDelete =
            myRole === "admin" || (isMine && !isAdminNote);

          return (
            <View
              key={note._id}
              style={[
                styles.card,
                isAdminNote && styles.adminCardHighlight,
              ]}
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
                        {uploaderLabel}
                      </Text>
                    </View>
                    {isMine && !isAdminNote && (
                      <View style={styles.myChip}>
                        <Text style={styles.myChipText}>My note</Text>
                      </View>
                    )}
                  </View>
                </View>

                {canShowDelete && (
                  <Pressable
                    style={styles.deletePill}
                    onPress={() => handleDelete(note)}
                  >
                    <Text style={styles.deletePillText}>Delete</Text>
                  </Pressable>
                )}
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
              </View>
            </View>
          );
        })}

        {notes.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No notes yet</Text>
            <Text style={styles.emptyText}>
              Be the first to upload a PDF for your class.
            </Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => router.push("/add-note" as never)}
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
  },
  adminCardHighlight: {
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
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
    marginTop: 2,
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
  myChip: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#DCFCE7",
  },
  myChipText: {
    fontSize: 10,
    color: "#166534",
    fontWeight: "500",
  },
  deletePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#FEE2E2",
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
    justifyContent: "flex-end",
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
