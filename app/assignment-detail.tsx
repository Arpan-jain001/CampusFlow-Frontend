// app/assignment-detail.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Linking,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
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

function formatDate(d: string) {
  return new Date(d).toLocaleString();
}

export default function AssignmentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(false);

  const [solutionModal, setSolutionModal] = useState(false);
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.9)).current;

  const [submitVisible, setSubmitVisible] = useState(false);
  const submitOpacity = useRef(new Animated.Value(0)).current;
  const submitScale = useRef(new Animated.Value(0.9)).current;
  const [submitUrl, setSubmitUrl] = useState("");
  const [submitNote, setSubmitNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cardAnim = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/assignments/${id}`);
      setAssignment(res.data);
      cardAnim.setValue(0);
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log("Load assignment detail error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  const cardTranslate = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  const openUrl = async (url?: string) => {
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.log("Open URL error", err);
    }
  };

  const openSolution = () => {
    if (assignment?.solutionUrl) {
      openUrl(assignment.solutionUrl);
      return;
    }
    setSolutionModal(true);
    modalOpacity.setValue(0);
    modalScale.setValue(0.9);
    Animated.parallel([
      Animated.timing(modalOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(modalScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 6,
      }),
    ]).start();
  };

  const closeSolutionModal = () => {
    Animated.parallel([
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0.9,
        duration: 130,
        useNativeDriver: true,
      }),
    ]).start(() => setSolutionModal(false));
  };

  const openSubmitModal = () => {
    setSubmitVisible(true);
    submitOpacity.setValue(0);
    submitScale.setValue(0.9);
    Animated.parallel([
      Animated.timing(submitOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(submitScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 6,
      }),
    ]).start();
  };

  const closeSubmitModal = () => {
    Animated.parallel([
      Animated.timing(submitOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: true,
      }),
      Animated.timing(submitScale, {
        toValue: 0.9,
        duration: 130,
        useNativeDriver: true,
      }),
    ]).start(() => setSubmitVisible(false));
  };

  const handleSubmitAssignment = async () => {
    if (!submitUrl.trim()) {
      Alert.alert("Missing URL", "Please paste your assignment URL first.");
      return;
    }
    if (!id) return;

    try {
      setSubmitting(true);
      await api.post(`/assignment-submissions/${id}`, {
        url: submitUrl.trim(),
        note: submitNote.trim() || undefined,
      });
      Alert.alert("Submitted", "Your assignment URL has been uploaded.");
      closeSubmitModal();
    } catch (e: any) {
      console.log(
        "Submit assignment error",
        e?.response?.data || e.message
      );
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not submit assignment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const now = new Date();
  const isOverdue =
    assignment && new Date(assignment.dueDate).getTime() < now.getTime();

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
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to assignments</Text>
        </Pressable>

        <Animated.View
          style={{
            opacity: cardAnim,
            transform: [{ translateY: cardTranslate }],
          }}
        >
          <View style={styles.card}>
            <Text style={styles.title}>{assignment?.title}</Text>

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
              Posted:{" "}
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

            {assignment?.description ? (
              <>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.description}>{assignment.description}</Text>
              </>
            ) : null}

            {(assignment?.fileUrl || assignment?.resourceLink) && (
              <>
                <Text style={styles.sectionTitle}>Resources</Text>
                <View style={styles.linksRow}>
                  {assignment.fileUrl && (
                    <Pressable
                      style={styles.linkPill}
                      onPress={() => openUrl(assignment.fileUrl)}
                    >
                      <Text style={styles.linkText}>Open attached file</Text>
                    </Pressable>
                  )}
                  {assignment.resourceLink && (
                    <Pressable
                      style={styles.linkPillSecondary}
                      onPress={() => openUrl(assignment.resourceLink)}
                    >
                      <Text style={styles.linkTextSecondary}>
                        View resource link
                      </Text>
                    </Pressable>
                  )}
                </View>
              </>
            )}

            <Text style={styles.sectionTitle}>Your submission</Text>
            <Text style={styles.helperText}>
              Submission is URL‑based. Upload your file to any cloud storage and
              paste the share link.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={openSubmitModal}
            >
              <Text style={styles.primaryButtonText}>Upload assignment URL</Text>
            </Pressable>

            <View style={styles.stepsBox}>
              <Text style={styles.stepsTitle}>
                How to create your assignment URL
              </Text>
              <Text style={styles.stepLine}>
                1. Write your assignment in Google Docs or as a PDF.
              </Text>
              <Text style={styles.stepLine}>
                2. Upload it to Google Drive, OneDrive, or any cloud storage.
              </Text>
              <Text style={styles.stepLine}>
                3. Change sharing to “Anyone with the link can view”.
              </Text>
              <Text style={styles.stepLine}>
                4. Copy the share link and paste it as your assignment URL.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Solution</Text>
            <Text style={styles.helperText}>
              Solution is visible only when your faculty uploads it, usually
              after the due date.
            </Text>

            <Pressable style={styles.secondaryButton} onPress={openSolution}>
              <Text style={styles.secondaryButtonText}>View solution</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Solution info modal */}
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
                opacity: modalOpacity,
                transform: [{ scale: modalScale }],
              },
            ]}
          >
            <Text style={styles.modalEmoji}>ℹ️</Text>
            <Text style={styles.modalTitle}>Solution not available yet</Text>
            <Text style={styles.modalText}>
              Your faculty has not uploaded the solution for this assignment
              yet. Solutions are usually shared only after the deadline.
            </Text>

            <Pressable
              style={styles.modalButton}
              onPress={closeSolutionModal}
            >
              <Text style={styles.modalButtonText}>Okay, got it</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>

      {/* Submit assignment URL modal */}
      <Modal
        visible={submitVisible}
        transparent
        animationType="none"
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <Animated.View
            style={[
              styles.modalCardWide,
              {
                opacity: submitOpacity,
                transform: [{ scale: submitScale }],
              },
            ]}
          >
            <Text style={styles.modalEmoji}>📤</Text>
            <Text style={styles.modalTitle}>Upload assignment URL</Text>
            <Text style={styles.modalText}>
              Paste the shareable link of your assignment. Make sure anyone with
              the link can view.
            </Text>

            <TextInput
              value={submitUrl}
              onChangeText={setSubmitUrl}
              placeholder="https://drive.google.com/..."
              placeholderTextColor="#9CA3AF"
              style={styles.modalInput}
            />

            <TextInput
              value={submitNote}
              onChangeText={setSubmitNote}
              placeholder="Optional note for your faculty"
              placeholderTextColor="#9CA3AF"
              style={[styles.modalInput, styles.modalTextArea]}
              multiline
            />

            <View style={styles.modalButtonsRow}>
              <Pressable
                style={[styles.modalButtonOutline, { marginRight: 8 }]}
                onPress={closeSubmitModal}
              >
                <Text style={styles.modalButtonOutlineText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalButton,
                  submitting && { opacity: 0.7 },
                ]}
                onPress={handleSubmitAssignment}
                disabled={submitting}
              >
                <Text style={styles.modalButtonText}>
                  {submitting ? "Submitting..." : "Submit URL"}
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
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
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
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginTop: 14,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: "#4B5563",
  },
  linksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  linkPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#DBEAFE",
  },
  linkPillSecondary: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
  },
  linkText: {
    fontSize: 12,
    color: "#1D4ED8",
    fontWeight: "600",
  },
  linkTextSecondary: {
    fontSize: 12,
    color: "#4B5563",
    fontWeight: "500",
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    marginBottom: 10,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 14,
  },
  stepsBox: {
    borderRadius: 16,
    padding: 10,
    backgroundColor: "#F3F4F6",
    marginTop: 4,
    marginBottom: 10,
  },
  stepsTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  stepLine: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 2,
  },
  secondaryButton: {
    borderRadius: 999,
    paddingVertical: 9,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5F5",
    backgroundColor: "#EFF6FF",
    marginTop: 4,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1D4ED8",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "80%",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 24,
    elevation: 10,
    alignItems: "center",
  },
  modalCardWide: {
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
    marginBottom: 12,
  },
  modalButton: {
    paddingHorizontal: 18,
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
  modalTextArea: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  modalButtonsRow: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "flex-end",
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
