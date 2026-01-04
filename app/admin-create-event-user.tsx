// app/admin-create-event-user.tsx
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Animated,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { createEvent } from "../src/services/eventService";

type EventType = "exam" | "assignment" | "meetup" | "other";

const LOCATION_PRESETS = [
  "Faculty cabin",
  "Block B, Room 105",
  "Library discussion room",
];

const DESCRIPTION_PRESETS = [
  "Ask the student to bring notebook, pen and previous assignment sheets.",
  "Share doubts prepared in advance and be on time.",
  "Remind student about pending tasks and attendance discussion.",
];

export default function AdminCreateEventUserScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const targetUserId = params.id;

  const [title, setTitle] = useState("One‑to‑one mentoring");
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

  // entry animation
  const cardAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(cardAnim, {
      toValue: 1,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [cardAnim]);

  const cardTranslate = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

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
        forUserId: targetUserId,
      } as any);

      Alert.alert("Assigned", "Event created for this student.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (e: any) {
      console.log(
        "Admin create user event error",
        e?.response?.data || e.message
      );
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
      <Text style={styles.kicker}>CampusFlow · Admin</Text>
      <Text style={styles.title}>Event for one student</Text>
      <Text style={styles.subtitle}>
        This event will appear only on the selected student&apos;s calendar.
      </Text>

      <Animated.View
        style={{
          opacity: cardAnim,
          transform: [{ translateY: cardTranslate }],
        }}
      >
        {/* Quick title presets */}
        <View style={styles.field}>
          <Text style={styles.label}>Quick title</Text>
          <View style={styles.badgeRow}>
            {["1:1 mentoring", "Extra class", "Submission reminder"].map(
              (preset) => (
                <Pressable
                  key={preset}
                  style={styles.badge}
                  onPress={() => setTitle(preset)}
                >
                  <Text style={styles.badgeText}>{preset}</Text>
                </Pressable>
              )
            )}
          </View>
        </View>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="One‑to‑one mentoring"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        {/* Type pills */}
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

        {/* Date / time */}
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

        {/* Location with suggestions */}
        <View style={styles.field}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Faculty cabin / Block B, Room 105"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
          <View style={styles.suggestionRow}>
            {LOCATION_PRESETS.map((loc) => (
              <Pressable
                key={loc}
                style={styles.suggestionChip}
                onPress={() => setLocation(loc)}
              >
                <Text style={styles.suggestionText}>{loc}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Description with suggestions */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Write what this student should prepare or bring..."
            placeholderTextColor="#9CA3AF"
            style={[styles.input, styles.textArea]}
            multiline
          />
          <View style={styles.suggestionColumn}>
            {DESCRIPTION_PRESETS.map((desc) => (
              <Pressable
                key={desc}
                style={styles.suggestionLine}
                onPress={() => setDescription(desc)}
              >
                <Text style={styles.suggestionLineText} numberOfLines={2}>
                  {desc}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          style={[styles.primaryButton, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Assigning..." : "Create event for student"}
          </Text>
        </Pressable>
      </Animated.View>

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
    paddingVertical: 80,
  },
  kicker: {
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#6B7280",
    fontWeight: "600",
    marginBottom: 4,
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
    color: "#111827",
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#E0F2FE",
  },
  badgeText: {
    fontSize: 11,
    color: "#0369A1",
    fontWeight: "500",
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
  suggestionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
  },
  suggestionText: {
    fontSize: 11,
    color: "#4B5563",
  },
  suggestionColumn: {
    marginTop: 6,
    rowGap: 6,
  },
  suggestionLine: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
  },
  suggestionLineText: {
    fontSize: 12,
    color: "#4B5563",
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
