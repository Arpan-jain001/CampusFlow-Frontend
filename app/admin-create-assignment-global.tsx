// app/admin-create-assignment-global.tsx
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
  "DSA worksheet",
  "Lab file submission",
  "Mini project report",
];

const SUBJECT_PRESETS = ["DSA", "OOP", "DBMS", "OS"];

export default function AdminCreateAssignmentGlobalScreen() {
  const router = useRouter();

  const [title, setTitle] = useState("DSA worksheet");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState<"theory" | "practical" | "coding">("theory");
  const [dueDate, setDueDate] = useState("");
  const [course, setCourse] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [resourceLink, setResourceLink] = useState("");
  const [solutionUrl, setSolutionUrl] = useState("");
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
    if (!title.trim() || !dueDate.trim()) {
      Alert.alert("Missing fields", "Title and due date are required.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/assignments", {
        title: title.trim(),
        description: description.trim() || undefined,
        subject: subject.trim() || undefined,
        type,
        dueDate,
        course: course.trim() || undefined,
        fileUrl: fileUrl.trim() || undefined,
        resourceLink: resourceLink.trim() || undefined,
        // usually solutionUrl blank rahega yahan,
        // later admin edit screen se set karega
        solutionUrl: solutionUrl.trim() || undefined,
      });

      Alert.alert("Created", "Assignment shared with all students.", [
        {
          text: "OK",
          onPress: () => router.replace("/home-admin" as never),
        },
      ]);
    } catch (e: any) {
      console.log(
        "Create assignment global error",
        e?.response?.data || e.message
      );
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create assignment."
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
      <Text style={styles.title}>Global assignment</Text>
      <Text style={styles.subtitle}>
        Create an assignment that appears in every student&apos;s list.
      </Text>

      <Animated.View
        style={{
          opacity: cardAnim,
          transform: [{ translateY: cardTranslate }],
        }}
      >
        <Text style={styles.label}>Quick title</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 8 }}
        >
          {TITLE_PRESETS.map((preset) => (
            <Pressable
              key={preset}
              style={styles.badge}
              onPress={() => setTitle(preset)}
            >
              <Text style={styles.badgeText}>{preset}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.label}>Title *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="DSA worksheet 3"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Text style={styles.label}>Subject</Text>
        <TextInput
          value={subject}
          onChangeText={setSubject}
          placeholder="DSA"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 8 }}
        >
          {SUBJECT_PRESETS.map((s) => (
            <Pressable
              key={s}
              style={styles.chip}
              onPress={() => setSubject(s)}
            >
              <Text style={styles.chipText}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.label}>Course / Section</Text>
        <TextInput
          value={course}
          onChangeText={setCourse}
          placeholder="B.Tech CSE · 3rd year"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Text style={styles.label}>Type</Text>
        <View style={styles.typeRow}>
          {(["theory", "practical", "coding"] as const).map((t) => (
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

        <Text style={styles.label}>Due date *</Text>
        <TextInput
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2025-12-10"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Mention questions, file format or submission link..."
          placeholderTextColor="#9CA3AF"
          style={[styles.input, styles.textArea]}
          multiline
        />

        <Text style={styles.label}>Attachment URL (PDF / file)</Text>
        <TextInput
          value={fileUrl}
          onChangeText={setFileUrl}
          placeholder="https://.../assignment.pdf"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Text style={styles.label}>Resource link</Text>
        <TextInput
          value={resourceLink}
          onChangeText={setResourceLink}
          placeholder="Google Drive / GitHub / Docs link"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Text style={styles.label}>Solution URL (optional, later)</Text>
        <TextInput
          value={solutionUrl}
          onChangeText={setSolutionUrl}
          placeholder="Leave blank for now, fill when due date is over"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        <Pressable
          style={[styles.primaryButton, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Creating..." : "Create assignment"}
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
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#4B5563",
    marginBottom: 4,
    marginTop: 8,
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
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#E0F2FE",
    marginRight: 8,
    marginTop: 4,
  },
  badgeText: {
    fontSize: 11,
    color: "#0369A1",
    fontWeight: "500",
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    marginRight: 6,
    marginTop: 4,
  },
  chipText: {
    fontSize: 11,
    color: "#4B5563",
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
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
    marginTop: 16,
    marginBottom: 24,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
});
