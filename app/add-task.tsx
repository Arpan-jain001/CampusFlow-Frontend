// app/add-task.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  createTask,
  updateTask,
  fetchMyTasks,
  deleteTask,
} from "../src/services/taskService";
import { getAuth } from "../src/auth/storage";

type Priority = "low" | "medium" | "high";
type Status = "todo" | "in_progress" | "done";

export default function AddTaskScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const taskId = params.id as string | undefined;

  const isEditing = !!taskId;

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState(""); // YYYY-MM-DD
  const [status, setStatus] = useState<Status>("todo");
  const [loading, setLoading] = useState(false);
  const [isAdminTask, setIsAdminTask] = useState(false);

  // load task + decide ki admin ne assign kia ya user ne khud banaya
  useEffect(() => {
    if (!isEditing) return;

    (async () => {
      try {
        const { user } = await getAuth();
        const currentUserId = user?._id || user?.id;

        const all = await fetchMyTasks();
        const found = all.find((t: any) => t._id === taskId);
        if (found) {
          setTitle(found.title || "");
          setSubject(found.subject || "");
          setDescription(found.description || "");
          setPriority(found.priority || "medium");
          setStatus(found.status || "todo");
          if (found.dueDate) {
            setDueDate(found.dueDate.substring(0, 10));
          }

          if (currentUserId && found.createdBy && found.createdBy !== currentUserId) {
            setIsAdminTask(true);
          } else {
            setIsAdminTask(false);
          }
        }
      } catch (e) {
        console.log("Load single task error", e);
      }
    })();
  }, [isEditing, taskId]);

  const handleSave = async () => {
    if (!title) {
      Alert.alert("Missing title", "Please enter a title for the task.");
      return;
    }

    try {
      setLoading(true);
      const payload: any = {
        // admin task ke liye basic fields lock: sirf status update karein
        title: isAdminTask ? undefined : title,
        subject: isAdminTask ? undefined : subject,
        description: isAdminTask ? undefined : description,
        priority: isAdminTask ? undefined : priority,
        dueDate: isAdminTask ? undefined : dueDate || undefined,
      };

      if (isEditing) {
        // status hamesha editable rahe (admin task bhi)
        payload.status = status;
        // undefined fields backend me ignore hon (controller me conditionals hain)
        await updateTask(taskId!, payload);
      } else {
        await createTask({
          title,
          subject,
          description,
          priority,
          dueDate: dueDate || undefined,
        });
      }

      router.replace("/tasks" as never);
    } catch (e: any) {
      console.log("Save task error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not save task."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing) return;

    if (isAdminTask) {
      Alert.alert(
        "Action not allowed",
        "You don't have permission to delete tasks assigned by admin."
      );
      return;
    }

    const doDelete = async () => {
      try {
        await deleteTask(taskId!);

        if (Platform.OS === "web") {
          console.log("TASK DELETED OK (web)");
          router.replace("/tasks" as never);
        } else {
          Alert.alert("Deleted", "Your task was deleted successfully.", [
            {
              text: "OK",
              onPress: () => router.replace("/tasks" as never),
            },
          ]);
        }
      } catch (e: any) {
        console.log("Delete task error", e?.response?.data || e.message);
        Alert.alert(
          "Error",
          e?.response?.data?.message || "Could not delete task."
        );
      }
    };

    if (Platform.OS === "web") {
      const ok = window.confirm("Are you sure you want to delete this task?");
      if (ok) {
        doDelete();
      }
    } else {
      Alert.alert("Delete task", "Are you sure you want to delete this task?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: doDelete,
        },
      ]);
    }
  };

  const disabledFields = isEditing && isAdminTask;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F3F4F6" }}
      contentContainerStyle={styles.root}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        {isEditing ? "Edit task" : "New task"}
      </Text>
      <Text style={styles.subtitle}>
        {isEditing && isAdminTask
          ? "This task was assigned by admin. You can update status but cannot change its details."
          : "Keep your assignments organized with clear priorities."}
      </Text>

      {/* Title */}
      <View style={styles.field}>
        <Text style={styles.label}>Title</Text>
        <View
          style={[
            styles.inputWrapper,
            disabledFields && { backgroundColor: "#E5E7EB" },
          ]}
        >
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Finish DSA assignment"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            editable={!disabledFields}
          />
        </View>
      </View>

      {/* Subject + due date */}
      <View style={styles.row}>
        <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
          <Text style={styles.label}>Subject</Text>
          <View
            style={[
              styles.inputWrapper,
              disabledFields && { backgroundColor: "#E5E7EB" },
            ]}
          >
            <TextInput
              value={subject}
              onChangeText={setSubject}
              placeholder="Data Structures"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              editable={!disabledFields}
            />
          </View>
        </View>
        <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
          <Text style={styles.label}>Due date (YYYY-MM-DD)</Text>
          <View
            style={[
              styles.inputWrapper,
              disabledFields && { backgroundColor: "#E5E7EB" },
            ]}
          >
            <TextInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="2025-12-10"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              editable={!disabledFields}
            />
          </View>
        </View>
      </View>

      {/* Priority */}
      <View style={styles.field}>
        <Text style={styles.label}>Priority</Text>
        <View style={styles.chipRow}>
          {(["low", "medium", "high"] as const).map((p) => (
            <Pressable
              key={p}
              onPress={() => !disabledFields && setPriority(p)}
              style={[
                styles.chip,
                priority === p && styles.chipActive,
                disabledFields && { opacity: 0.6 },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  priority === p && styles.chipTextActive,
                ]}
              >
                {p === "low" ? "Low" : p === "medium" ? "Medium" : "High"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Status: hamesha editable when editing */}
      {isEditing && (
        <View style={styles.field}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.chipRow}>
            {(["todo", "in_progress", "done"] as const).map((s) => (
              <Pressable
                key={s}
                onPress={() => setStatus(s)}
                style={[
                  styles.chip,
                  status === s && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    status === s && styles.chipTextActive,
                  ]}
                >
                  {s === "todo"
                    ? "To do"
                    : s === "in_progress"
                    ? "In progress"
                    : "Done"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Description */}
      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <View
          style={[
            styles.inputWrapper,
            disabledFields && { backgroundColor: "#E5E7EB" },
          ]}
        >
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add some details..."
            placeholderTextColor="#9CA3AF"
            style={[styles.input, styles.textArea]}
            multiline
            editable={!disabledFields}
          />
        </View>
      </View>

      {/* Save */}
      <Pressable
        style={[styles.primaryButton, loading && { opacity: 0.7 }]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
            ? "Save changes"
            : "Create task"}
        </Text>
      </Pressable>

      {/* Delete */}
      {isEditing && (
        <Pressable
          style={[
            styles.deleteButton,
            isAdminTask && { opacity: 0.6 },
          ]}
          onPress={handleDelete}
        >
          <Text style={styles.deleteButtonText}>Delete task</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: 20,
    paddingVertical: 100,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 18,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 4,
  },
  inputWrapper: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 9,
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
  chipRow: {
    flexDirection: "row",
    columnGap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  chipActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  chipText: {
    fontSize: 12,
    color: "#4B5563",
  },
  chipTextActive: {
    fontWeight: "600",
    color: "#F9FAFB",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
  deleteButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.8)",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#B91C1C",
    fontWeight: "600",
    fontSize: 14,
  },
});
