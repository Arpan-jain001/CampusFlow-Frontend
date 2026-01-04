// app/admin-create-activity-global.tsx
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Animated,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";

const TITLE_PRESETS = [
  "Campus announcement",
  "Exam schedule update",
  "Important notice",
];

const MESSAGE_PRESETS = [
  "Please check your events tab for the latest schedule.",
  "This announcement applies to all students in the class.",
  "Make sure to read this carefully and follow the instructions.",
];

export default function AdminCreateActivityGlobalScreen() {
  const router = useRouter();

  const [title, setTitle] = useState("Campus announcement");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Missing fields", "Title is required.");
      return;
    }

    try {
      setLoading(true);
      // yahan ek admin broadcast endpoint use karo:
      // POST /admin/activity/broadcast { title, message }
      await api.post("/admin/activity/broadcast", {
        title: title.trim(),
        message: message.trim() || undefined,
      });

      Alert.alert("Sent", "Activity has been broadcast to students.", [
        {
          text: "OK",
          onPress: () => router.replace("/home-admin" as never),
        },
      ]);
    } catch (e: any) {
      console.log(
        "Admin broadcast activity error",
        e?.response?.data || e.message
      );
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create activity."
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
      <Text style={styles.title}>Broadcast activity</Text>
      <Text style={styles.subtitle}>
        Publish a notification that appears in every student&apos;s feed.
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
            {TITLE_PRESETS.map((preset) => (
              <Pressable
                key={preset}
                style={styles.badge}
                onPress={() => setTitle(preset)}
              >
                <Text style={styles.badgeText}>{preset}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Campus announcement"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />
        </View>

        {/* Message */}
        <View style={styles.field}>
          <Text style={styles.label}>Message</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Write what this announcement is about..."
            placeholderTextColor="#9CA3AF"
            style={[styles.input, styles.textArea]}
            multiline
          />
          <View style={styles.suggestionColumn}>
            {MESSAGE_PRESETS.map((m) => (
              <Pressable
                key={m}
                style={styles.suggestionLine}
                onPress={() => setMessage(m)}
              >
                <Text style={styles.suggestionLineText} numberOfLines={2}>
                  {m}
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
            {loading ? "Sending..." : "Broadcast activity"}
          </Text>
        </Pressable>
      </Animated.View>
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
    minHeight: 100,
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
