// app/admin-create-note-global.tsx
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
import { createNote } from "../src/services/noteService";

export default function AdminCreateNoteGlobalScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !fileUrl.trim()) {
      Alert.alert("Missing fields", "Title and PDF URL are required.");
      return;
    }

    try {
      setLoading(true);
      await createNote({
        title: title.trim(),
        description: description.trim() || undefined,
        fileUrl: fileUrl.trim(),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t.length > 0),
      });

      Alert.alert(
        "Global note created",
        "This note is now visible to all students.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/home-admin" as never),
          },
        ]
      );
    } catch (e: any) {
      console.log("Create admin note error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create global note."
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
      <Text style={styles.title}>Broadcast note</Text>
      <Text style={styles.subtitle}>
        Upload a PDF once and make it available to every active student.
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="DSA cheatsheet – semester 3"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Short description of what this note covers..."
          placeholderTextColor="#9CA3AF"
          style={[styles.input, styles.textArea]}
          multiline
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>PDF URL *</Text>
        <TextInput
          value={fileUrl}
          onChangeText={setFileUrl}
          placeholder="https://drive.google.com/... or https://res.cloudinary.com/..."
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Tags (comma separated)</Text>
        <TextInput
          value={tags}
          onChangeText={setTags}
          placeholder="DSA, arrays, all branches"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />
      </View>

      <Pressable
        style={[styles.primaryButton, loading && { opacity: 0.7 }]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? "Publishing..." : "Publish global note"}
        </Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.back()}
      >
        <Text style={styles.secondaryButtonText}>Cancel</Text>
      </Pressable>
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
    minHeight: 80,
    textAlignVertical: "top",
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
  secondaryButton: {
    marginTop: 10,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6B7280",
  },
});
