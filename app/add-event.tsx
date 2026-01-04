// app/add-event.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { createEvent } from "../src/services/eventService";

type EventType = "exam" | "assignment" | "meetup" | "other";

export default function AddEventScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<EventType>("other");
  const [dateTime, setDateTime] = useState<Date | null>(null);
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  const formattedDate = dateTime
    ? dateTime.toLocaleDateString()
    : "Pick date";
  const formattedTime = dateTime
    ? dateTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "Pick time";

  const handleConfirm = (dt: Date) => {
    setDateTime(dt);
    setPickerVisible(false);
  };

  const handleSave = async () => {
    if (!title.trim() || !dateTime) {
      Alert.alert(
        "Missing fields",
        "Title and date/time are required for an event."
      );
      return;
    }

    try {
      setLoading(true);
      await createEvent({
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        dateTime: dateTime.toISOString(),
        location: location.trim() || undefined,
      });

      Alert.alert("Success", "Event added to your calendar.", [
        {
          text: "OK",
          onPress: () => router.replace("/events" as never),
        },
      ]);
    } catch (e: any) {
      console.log("Create event error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create event."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F3F4F6" }}
      contentContainerStyle={styles.root}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Add event</Text>
      <Text style={styles.subtitle}>
        Capture exams, assignments or meetups so nothing slips through.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Mid‑sem DSA exam"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Type</Text>
        <View style={styles.typeRow}>
          {(["exam", "assignment", "meetup", "other"] as const).map((t) => (
            <Pressable
              key={t}
              style={[
                styles.typePill,
                type === t && styles.typePillActive,
              ]}
              onPress={() => setType(t)}
            >
              <Text
                style={[
                  styles.typePillText,
                  type === t && styles.typePillTextActive,
                ]}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.fieldRow}>
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>Date *</Text>
          <Pressable
            style={styles.input}
            onPress={() => setPickerVisible(true)}
          >
            <Text style={{ color: dateTime ? "#111827" : "#9CA3AF" }}>
              {formattedDate}
            </Text>
          </Pressable>
        </View>
        <View style={{ width: 10 }} />
        <View style={[styles.field, { flex: 1 }]}>
          <Text style={styles.label}>Time *</Text>
          <Pressable
            style={styles.input}
            onPress={() => setPickerVisible(true)}
          >
            <Text style={{ color: dateTime ? "#111827" : "#9CA3AF" }}>
              {formattedTime}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Location</Text>
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="Block A, Room 204"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Syllabus, instructions or any extra details..."
          placeholderTextColor="#9CA3AF"
          style={[styles.input, styles.textArea]}
          multiline
        />
      </View>

      <Pressable
        style={[styles.primaryButton, loading && { opacity: 0.7 }]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? "Saving..." : "Save event"}
        </Text>
      </Pressable>

      <DateTimePickerModal
        isVisible={pickerVisible}
        mode="datetime"
        onConfirm={handleConfirm}
        onCancel={() => setPickerVisible(false)}
      />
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
  fieldRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#4B5563",
    marginBottom: 4,
  },
  input: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  typePillActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  typePillText: {
    fontSize: 12,
    color: "#4B5563",
  },
  typePillTextActive: {
    color: "#F9FAFB",
    fontWeight: "600",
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
});
