// E:\CampusFlow\campusflow-mobile\app\admin-create-quiz-user.tsx
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  Animated,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { api } from "../src/services/api";

type Question = {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  marks: number;
};

// ---- Time helpers (IST + 12h UI) ----
function formatIstForInput(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 330 * 60000);

  const day = String(ist.getDate()).padStart(2, "0");
  const month = String(ist.getMonth() + 1).padStart(2, "0");
  const year = ist.getFullYear();

  let hours = ist.getHours();
  const minutes = String(ist.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hourStr = String(hours).padStart(2, "0");

  return `${day}/${month}/${year} ${hourStr}:${minutes} ${ampm}`;
}

// -------------------------------------

export default function AdminCreateQuizUserScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const targetUserId = params.id;
  const targetUserName = params.name;

  const [title, setTitle] = useState("Special Quiz");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("0");

  const [questions, setQuestions] = useState<Question[]>([
    {
      questionText: "",
      options: ["", "", "", ""],
      correctOptionIndex: 0,
      marks: 1,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [pickerMode, setPickerMode] = useState<"start" | "end" | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const openPicker = (mode: "start" | "end") => {
    setPickerMode(mode);
    setPickerVisible(true);
  };

  const closePicker = () => setPickerVisible(false);

  const recalcDuration = (startIso: string, endIso: string) => {
    if (!startIso || !endIso) return;
    try {
      const start = new Date(startIso);
      const end = new Date(endIso);
      const diffMs = end.getTime() - start.getTime();
      if (diffMs <= 0) {
        setDurationMinutes("0");
        return;
      }
      const mins = Math.round(diffMs / 60000);
      setDurationMinutes(String(mins));
    } catch {}
  };

  const handleConfirm = (date: Date) => {
    const iso = date.toISOString(); // store full ISO
    if (pickerMode === "start") {
      setStartTime(iso);
      if (endTime) recalcDuration(iso, endTime);
    } else if (pickerMode === "end") {
      setEndTime(iso);
      if (startTime) recalcDuration(startTime, iso);
    }
    closePicker();
  };

  const updateQuestion = (index: number, patch: Partial<Question>) =>
    setQuestions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], ...patch };
      return copy;
    });

  const updateOption = (qIndex: number, optIndex: number, text: string) =>
    setQuestions((prev) => {
      const copy = [...prev];
      const q = { ...copy[qIndex] };
      const opts = [...q.options];
      opts[optIndex] = text;
      q.options = opts;
      copy[qIndex] = q;
      return copy;
    });

  const addQuestion = () =>
    setQuestions((prev) => [
      ...prev,
      {
        questionText: "",
        options: ["", "", "", ""],
        correctOptionIndex: 0,
        marks: 1,
      },
    ]);

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    if (!targetUserId) {
      Alert.alert("Error", "No student selected.");
      return;
    }
    if (!title.trim()) {
      Alert.alert("Missing", "Please enter quiz title.");
      return;
    }
    if (!startTime.trim() || !endTime.trim()) {
      Alert.alert("Missing", "Please select start and end time.");
      return;
    }
    if (!questions.length) {
      Alert.alert("Missing", "Add at least one question.");
      return;
    }
    const allQuestionsValid = questions.every(
      (q) =>
        q.questionText.trim() &&
        q.options.every((o) => o.trim()) &&
        q.correctOptionIndex >= 0
    );
    if (!allQuestionsValid) {
      Alert.alert(
        "Invalid",
        "Fill all question fields and select correct option."
      );
      return;
    }
    try {
      setLoading(true);
      await api.post("/quizzes", {
        title: title.trim(),
        subject: subject.trim() || undefined,
        description:
          description.trim() ||
          `Customized for ${targetUserName || "this student"}`,
        startTime,
        endTime,
        durationMinutes: Number(durationMinutes) || 0,
        questions: questions.map((q) => ({
          questionText: q.questionText.trim(),
          kind: "mcq",
          options: q.options.map((o) => o.trim()),
          correctOptionIndex: q.correctOptionIndex,
          marks: q.marks || 1,
        })),
        assignedTo: targetUserId,
        isPrivate: true,
      });
      Alert.alert(
        "Success",
        `Quiz created for ${targetUserName || "student"}.`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (e: any) {
      console.log("Create quiz user error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create quiz."
      );
    } finally {
      setLoading(false);
    }
  };

  const getInitialPickerDate = () => {
    try {
      if (pickerMode === "start" && startTime) return new Date(startTime);
      if (pickerMode === "end" && endTime) return new Date(endTime);
    } catch {}
    return new Date();
  };

  return (
    <Animated.View style={[styles.root, { opacity: fadeIn }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>CampusFlow · Admin</Text>
          <Text style={styles.title}>Custom Quiz</Text>
          <Text style={styles.subtitle}>
            Create a personalized quiz for {targetUserName || "this student"}.
          </Text>
        </View>

        {targetUserName && (
          <View style={styles.studentCard}>
            <Text style={styles.studentLabel}>👤 For Student</Text>
            <Text style={styles.studentName}>{targetUserName}</Text>
            <Text style={styles.studentHint}>
              This quiz will only be visible to this student.
            </Text>
          </View>
        )}

        {/* Quiz Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Quiz Details</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Quiz Title *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Backlog Assessment"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>
          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Subject</Text>
              <TextInput
                value={subject}
                onChangeText={setSubject}
                placeholder="e.g., DSA"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Marks per Q</Text>
              <TextInput
                value={questions[0]?.marks?.toString() || "1"}
                onChangeText={(v) => {
                  if (questions.length > 0) {
                    updateQuestion(0, { marks: Number(v) || 1 });
                  }
                }}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Description / Notes</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Special instructions or notes for this student..."
              placeholderTextColor="#9CA3AF"
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Timing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏱️ Timing (IST)</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Start Time *</Text>
            <Pressable
              onPress={() => openPicker("start")}
              style={styles.datePickerButton}
            >
              <TextInput
                value={formatIstForInput(startTime)}
                editable={false}
                placeholder="Tap to select start"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
                pointerEvents="none"
              />
            </Pressable>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>End Time *</Text>
            <Pressable
              onPress={() => openPicker("end")}
              style={styles.datePickerButton}
            >
              <TextInput
                value={formatIstForInput(endTime)}
                editable={false}
                placeholder="Tap to select end"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
                pointerEvents="none"
              />
            </Pressable>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Duration (auto-calculated)</Text>
            <View style={styles.durationBox}>
              <Text style={styles.durationText}>{durationMinutes} minutes</Text>
            </View>
          </View>
        </View>

        {/* Questions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            ❓ Questions ({questions.length})
          </Text>
          {questions.map((q, qIndex) => (
            <View key={qIndex} style={styles.qCard}>
              <View style={styles.qHeader}>
                <Text style={styles.qNumber}>Question {qIndex + 1}</Text>
                {questions.length > 1 && (
                  <Pressable onPress={() => removeQuestion(qIndex)}>
                    <Text style={styles.qRemove}>Remove</Text>
                  </Pressable>
                )}
              </View>
              <TextInput
                value={q.questionText}
                onChangeText={(t) =>
                  updateQuestion(qIndex, { questionText: t })
                }
                placeholder="Enter question text..."
                placeholderTextColor="#9CA3AF"
                style={[styles.input, { marginBottom: 10 }]}
              />
              <Text style={styles.optionsLabel}>Options</Text>
              {q.options.map((opt, optIndex) => (
                <Pressable
                  key={optIndex}
                  style={[
                    styles.optionRow,
                    q.correctOptionIndex === optIndex &&
                      styles.optionRowCorrect,
                  ]}
                  onPress={() =>
                    updateQuestion(qIndex, { correctOptionIndex: optIndex })
                  }
                >
                  <View
                    style={[
                      styles.optionRadio,
                      q.correctOptionIndex === optIndex &&
                        styles.optionRadioSelected,
                    ]}
                  >
                    {q.correctOptionIndex === optIndex && (
                      <View style={styles.optionRadioDot} />
                    )}
                  </View>
                  <TextInput
                    value={opt}
                    onChangeText={(t) =>
                      updateOption(qIndex, optIndex, t)
                    }
                    placeholder={`Option ${String.fromCharCode(
                      65 + optIndex
                    )}`}
                    placeholderTextColor="#9CA3AF"
                    style={styles.optionInput}
                  />
                </Pressable>
              ))}
              <Text style={styles.correctLabel}>
                ✓ Correct: Option{" "}
                {String.fromCharCode(65 + q.correctOptionIndex)}
              </Text>
            </View>
          ))}
          <Pressable style={styles.addQButton} onPress={addQuestion}>
            <Text style={styles.addQText}>+ Add Question</Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.submitButton, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? "Creating..." : "Create & Send"}
          </Text>
        </Pressable>
      </ScrollView>
      <DateTimePickerModal
        isVisible={pickerVisible}
        mode="datetime"
        onConfirm={handleConfirm}
        onCancel={closePicker}
        date={getInitialPickerDate()}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
  content: { paddingHorizontal: 20, paddingTop: 80, paddingBottom: 40 },
  header: { marginBottom: 20 },
  kicker: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#6B7280",
    fontWeight: "600",
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: { fontSize: 13, color: "#6B7280" },
  studentCard: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#DBEAFE",
    borderWidth: 1,
    borderColor: "#93C5FD",
    marginBottom: 24,
  },
  studentLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1D4ED8",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D4ED8",
    marginBottom: 4,
  },
  studentHint: { fontSize: 12, color: "#1D4ED8", opacity: 0.8 },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  field: { marginBottom: 12 },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  datePickerButton: {
    borderRadius: 14,
    overflow: "hidden",
  },
  durationBox: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F0F9FF",
    justifyContent: "center",
  },
  durationText: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "600",
  },
  qCard: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  qHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  qNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  qRemove: {
    fontSize: 12,
    color: "#DC2626",
    fontWeight: "600",
  },
  optionsLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginTop: 4,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  optionRowCorrect: {
    borderColor: "#22C55E",
    backgroundColor: "#DCFCE7",
  },
  optionRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  optionRadioSelected: {
    borderColor: "#22C55E",
  },
  optionRadioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
  },
  optionInput: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
  },
  correctLabel: {
    fontSize: 11,
    color: "#22C55E",
    fontWeight: "600",
    marginTop: 6,
  },
  addQButton: {
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    marginTop: 4,
  },
  addQText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  submitButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 24,
  },
  submitButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
});
