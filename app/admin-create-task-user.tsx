// app/admin-create-task-user.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

type Priority = "low" | "medium" | "high";
type Status = "todo" | "in_progress" | "done";

function Pill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        active && styles.pillActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function AdminCreateTaskUser() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; name?: string }>();
  const userId = params.id;
  const studentName = params.name;

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [status, setStatus] = useState<Status>("todo");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDate, setShowDate] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a title for the task.");
      return;
    }

    try {
      setLoading(true);
      const body: any = {
        title: title.trim(),
        subject: subject.trim() || undefined,
        description: description.trim() || undefined,
        priority,
        status,
      };
      if (dueDate) body.dueDate = dueDate.toISOString();

      const res = await api.post(`/tasks/user/${userId}`, body);
      console.log("USER TASK CREATED", res.data);

      Alert.alert(
        "Task created",
        `Task has been assigned to ${studentName || "this student"}.`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (e: any) {
      console.log(
        "Create user task error",
        e?.response?.status,
        e?.response?.data || e.message
      );
      Alert.alert(
        "Failed",
        e?.response?.data?.message || "Could not create task."
      );
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (_: any, selected?: Date) => {
    setShowDate(false);
    if (selected) setDueDate(selected);
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back to student details</Text>
        </Pressable>

        <Text style={styles.title}>Assign task</Text>
        <Text style={styles.subtitle}>
          This task will be visible only to{" "}
          {studentName || "the selected student"}.
        </Text>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>Title</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Complete lab record"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>
        </View>

        {/* Subject */}
        <View style={styles.field}>
          <Text style={styles.label}>Subject (optional)</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g. Operating Systems"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add instructions specific to this student"
              placeholderTextColor="#9CA3AF"
              style={[styles.input, { height: 90, textAlignVertical: "top" }]}
              multiline
            />
          </View>
        </View>

        {/* Priority */}
        <View style={styles.field}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.pillRow}>
            <Pill
              label="Low"
              active={priority === "low"}
              onPress={() => setPriority("low")}
            />
            <Pill
              label="Medium"
              active={priority === "medium"}
              onPress={() => setPriority("medium")}
            />
            <Pill
              label="High"
              active={priority === "high"}
              onPress={() => setPriority("high")}
            />
          </View>
        </View>

        {/* Status */}
        <View style={styles.field}>
          <Text style={styles.label}>Initial status</Text>
          <View style={styles.pillRow}>
            <Pill
              label="To do"
              active={status === "todo"}
              onPress={() => setStatus("todo")}
            />
            <Pill
              label="In progress"
              active={status === "in_progress"}
              onPress={() => setStatus("in_progress")}
            />
            <Pill
              label="Done"
              active={status === "done"}
              onPress={() => setStatus("done")}
            />
          </View>
        </View>

        {/* Due date */}
        <View style={styles.field}>
          <Text style={styles.label}>Due date</Text>
          <Pressable
            onPress={() => setShowDate(true)}
            style={({ pressed }) => [
              styles.dateButton,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.dateButtonText}>
              {dueDate
                ? dueDate.toDateString()
                : "Pick a due date (optional)"}
            </Text>
          </Pressable>

          {showDate && (
            <DateTimePicker
              value={dueDate || new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "calendar"}
              onChange={onDateChange}
            />
          )}
        </View>

        {/* CTA */}
        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && { opacity: 0.9 },
            loading && { opacity: 0.7 },
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Assigning..." : "Assign task"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

// styles same as global screen
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F9FAFB" },
  content: {
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  backText: {
    color: "#6B7280",
    fontSize: 13,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 18,
  },
  field: { marginBottom: 12 },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 4,
  },
  inputWrapper: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
  },
  pillRow: {
    flexDirection: "row",
    columnGap: 8,
    marginTop: 2,
  },
  pill: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  pillActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  pillText: {
    fontSize: 13,
    color: "#4B5563",
    fontWeight: "500",
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
  dateButton: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 2,
  },
  dateButtonText: {
    fontSize: 14,
    color: "#4B5563",
  },
  primaryButton: {
    marginTop: 20,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#2563EB",
    shadowColor: "#2563EB",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 6,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
