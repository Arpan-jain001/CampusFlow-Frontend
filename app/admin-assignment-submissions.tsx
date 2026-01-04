// app/admin-assignment-submissions.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
  Modal,
  TextInput,
  Alert,
  Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  solutionUrl?: string;
};

type Submission = {
  _id: string;
  url: string;
  note?: string;
  createdAt: string;
  student: {
    _id: string;
    name: string;
    email?: string;
    rollNumber?: number;
  };
};

function formatDate(d: string) {
  return new Date(d).toLocaleString();
}

export default function AdminAssignmentSubmissionsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<"submitted" | "pending">("submitted");

  const cardAnim = useRef(new Animated.Value(0)).current;

  const [solutionModal, setSolutionModal] = useState(false);
  const solutionOpacity = useRef(new Animated.Value(0)).current;
  const solutionScale = useRef(new Animated.Value(0.9)).current;
  const [solutionInput, setSolutionInput] = useState("");
  const [savingSolution, setSavingSolution] = useState(false);

  const load = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [aRes, sRes] = await Promise.all([
        api.get(`/assignments/${id}`),
        api.get(`/assignment-submissions/${id}/submitted`),
      ]);
      setAssignment(aRes.data);
      setSubs(sRes.data || []);
      setSolutionInput(aRes.data?.solutionUrl || "");
      cardAnim.setValue(0);
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log("Admin load assignment submissions error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const cardTranslate = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.log("Open URL error", err);
    }
  };

  const openSolutionModal = () => {
    setSolutionModal(true);
    solutionOpacity.setValue(0);
    solutionScale.setValue(0.9);
    Animated.parallel([
      Animated.timing(solutionOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(solutionScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 6,
      }),
    ]).start();
  };

  const closeSolutionModal = () => {
    Animated.parallel([
      Animated.timing(solutionOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: true,
      }),
      Animated.timing(solutionScale, {
        toValue: 0.9,
        duration: 130,
        useNativeDriver: true,
      }),
    ]).start(() => setSolutionModal(false));
  };

  const handleSaveSolution = async () => {
    if (!id) return;
    try {
      setSavingSolution(true);
      await api.put(`/assignments/${id}`, {
        solutionUrl: solutionInput.trim() || undefined,
      });
      Alert.alert("Saved", "Solution URL updated.");
      await load();
      closeSolutionModal();
    } catch (e: any) {
      console.log("Save solution error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not update solution."
      );
    } finally {
      setSavingSolution(false);
    }
  };

  const now = new Date();
  const isOverdue =
    assignment && new Date(assignment.dueDate).getTime() < now.getTime();

  const isPerStudent = !!assignment?.targetUserId;

  // Pending calculation (simple version):
  // abhi sirf count level pe: submitted = subs.length, pending = unknown
  const submittedCount = subs.length;

  if (!assignment && !loading) {
    return (
      <View style={styles.loadingRoot}>
        <Text style={styles.loadingText}>Assignment not found.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
      </View>
    );
  }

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
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to assignments overview</Text>
        </Pressable>

        <Animated.View
          style={{
            opacity: cardAnim,
            transform: [{ translateY: cardTranslate }],
          }}
        >
          <View style={styles.card}>
            <Text style={styles.title}>{assignment?.title}</Text>

            <View style={styles.scopeRow}>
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

            <Text style={styles.metaLine}>
              Due:{" "}
              <Text
                style={[
                  styles.metaStrong,
                  isOverdue && { color: "#B91C1C" },
                ]}
              >
                {assignment && formatDate(assignment.dueDate)}
                {isOverdue ? " · Overdue" : ""}
              </Text>
            </Text>

            <Text style={styles.metaLine}>
              Created:{" "}
              <Text style={styles.metaStrong}>
                {assignment && formatDate(assignment.createdAt)}
              </Text>
            </Text>

            {assignment?.subject && (
              <Text style={styles.metaLine}>
                Subject:{" "}
                <Text style={styles.metaStrong}>{assignment.subject}</Text>
              </Text>
            )}

            {assignment?.course && (
              <Text style={styles.metaLine}>
                Course / Section:{" "}
                <Text style={styles.metaStrong}>{assignment.course}</Text>
              </Text>
            )}

            <View style={styles.statsRow}>
              <View style={styles.statChip}>
                <Text style={styles.statLabel}>Submitted</Text>
                <Text style={styles.statValue}>{submittedCount}</Text>
              </View>
              <View style={styles.statChip}>
                <Text style={styles.statLabel}>Pending</Text>
                <Text style={styles.statValue}>—</Text>
              </View>
            </View>

            <View style={styles.tabRow}>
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
                  Submitted
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.tabChip,
                  tab === "pending" && styles.tabChipActive,
                ]}
                onPress={() => setTab("pending")}
              >
                <Text
                  style={[
                    styles.tabText,
                    tab === "pending" && styles.tabTextActive,
                  ]}
                >
                  Pending
                </Text>
              </Pressable>
            </View>

            {tab === "submitted" ? (
              <View style={{ marginTop: 8 }}>
                {subs.length === 0 && (
                  <Text style={styles.helperText}>
                    No student has submitted this assignment yet.
                  </Text>
                )}
                {subs.map((s) => (
                  <View key={s._id} style={styles.studentRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {s.student.name?.charAt(0)?.toUpperCase() || "S"}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>
                        {s.student.name}{" "}
                        {s.student.rollNumber !== undefined
                          ? `· Roll #${s.student.rollNumber}`
                          : ""}
                      </Text>
                      <Text style={styles.studentMeta} numberOfLines={1}>
                        {formatDate(s.createdAt)}
                      </Text>
                      <Pressable onPress={() => openUrl(s.url)}>
                        <Text style={styles.studentUrl} numberOfLines={1}>
                          {s.url}
                        </Text>
                      </Pressable>
                      {s.note ? (
                        <Text style={styles.studentNote} numberOfLines={2}>
                          Note: {s.note}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={{ marginTop: 8 }}>
                <Text style={styles.helperText}>
                  Pending list will show students who have not submitted yet,
                  once you connect course‑wise student data.
                </Text>
              </View>
            )}

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
              Solution
            </Text>
            <Text style={styles.helperText}>
              Upload a solution URL after the deadline. Students will be able to
              open it from their assignment detail screen.
            </Text>

            {assignment?.solutionUrl ? (
              <Pressable
                style={styles.solutionLinkPill}
                onPress={() => openUrl(assignment.solutionUrl!)}
              >
                <Text style={styles.solutionLinkText} numberOfLines={1}>
                  {assignment.solutionUrl}
                </Text>
              </Pressable>
            ) : (
              <Text style={styles.helperTextSmall}>
                No solution uploaded yet.
              </Text>
            )}

            <Pressable
              style={styles.primaryButton}
              onPress={openSolutionModal}
            >
              <Text style={styles.primaryButtonText}>Upload / edit solution</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Solution URL modal */}
      <Modal
        visible={solutionModal}
        transparent
        animationType="none"
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <Animated.View
            style={[
              styles.modalCard,
              {
                opacity: solutionOpacity,
                transform: [{ scale: solutionScale }],
              },
            ]}
          >
            <Text style={styles.modalEmoji}>📝</Text>
            <Text style={styles.modalTitle}>Solution URL</Text>
            <Text style={styles.modalText}>
              Paste the shareable solution URL. Students will only see it on
              their side after you save it.
            </Text>

            <TextInput
              value={solutionInput}
              onChangeText={setSolutionInput}
              placeholder="https://drive.google.com/..."
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />

            <View style={styles.modalButtonsRow}>
              <Pressable
                style={[styles.modalButtonOutline, { marginRight: 8 }]}
                onPress={closeSolutionModal}
              >
                <Text style={styles.modalButtonOutlineText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalButton,
                  savingSolution && { opacity: 0.7 },
                ]}
                onPress={handleSaveSolution}
                disabled={savingSolution}
              >
                <Text style={styles.modalButtonText}>
                  {savingSolution ? "Saving..." : "Save solution"}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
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
    backgroundColor: "#FDE68A",
    opacity: 0.6,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
  },
  backText: {
    color: "#6B7280",
    fontSize: 13,
    marginBottom: 10,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#6B7280",
    marginBottom: 8,
  },
  card: {
    borderRadius: 22,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  scopeRow: {
    flexDirection: "row",
    marginBottom: 4,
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
  metaLine: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  metaStrong: {
    color: "#111827",
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    columnGap: 8,
    marginTop: 10,
  },
  statChip: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#F3F4F6",
  },
  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginTop: 2,
  },
  tabRow: {
    flexDirection: "row",
    marginTop: 14,
    marginBottom: 4,
    columnGap: 8,
  },
  tabChip: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 7,
    alignItems: "center",
    backgroundColor: "#E5E7EB",
  },
  tabChipActive: {
    backgroundColor: "#2563EB",
  },
  tabText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#F9FAFB",
    fontWeight: "600",
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  helperTextSmall: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4,
  },
  studentRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 4,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D4ED8",
  },
  studentName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  studentMeta: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  studentUrl: {
    fontSize: 12,
    color: "#2563EB",
    marginTop: 2,
  },
  studentNote: {
    fontSize: 11,
    color: "#4B5563",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  solutionLinkPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#E0F2FE",
    marginTop: 6,
  },
  solutionLinkText: {
    fontSize: 12,
    color: "#1D4ED8",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 10,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "88%",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 24,
    elevation: 10,
  },
  modalEmoji: {
    fontSize: 28,
    marginBottom: 4,
    textAlign: "center",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
    textAlign: "center",
  },
  modalText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    marginBottom: 10,
  },
  modalInput: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: "#111827",
    marginBottom: 8,
    backgroundColor: "#F9FAFB",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
  },
  modalButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F9FAFB",
  },
  modalButtonOutline: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  modalButtonOutlineText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#374151",
  },
});
