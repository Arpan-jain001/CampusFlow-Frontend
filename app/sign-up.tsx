import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";

export default function SignUpScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [college, setCollege] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState(""); // YYYY-MM-DD
  const [degree, setDegree] = useState("B.Tech");
  const [branch, setBranch] = useState("CSE");
  const [year, setYear] = useState("3");

  const [showDobPicker, setShowDobPicker] = useState(false);
  const [dobDate, setDobDate] = useState<Date | null>(null);

  const handleDobChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (event.type === "dismissed") {
      setShowDobPicker(false);
      return;
    }
    if (selected) {
      setShowDobPicker(Platform.OS === "ios"); // iOS me picker open reh sakta hai
      setDobDate(selected);
      const iso = selected.toISOString().split("T")[0]; // YYYY-MM-DD
      setDob(iso);
    }
  };

  const handleSignUp = async () => {
    if (!name || !email || !password || !dob || !college) {
      Alert.alert("Missing info", "Please fill all required fields.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/signup", {
        name,
        email,
        password,
        dob,
        degree,
        branch,
        year,
        college,
      });

      Alert.alert(
        "OTP sent",
        "We’ve emailed a 6‑digit code. If it’s not in your inbox, please check the spam or promotions folder.",
        [
          {
            text: "Enter OTP",
            onPress: () =>
              router.push({
                pathname: "/verify-otp",
                params: { email },
              } as never),
          },
        ]
      );
    } catch (error: any) {
      console.log("Signup error", error?.response?.data || error.message);
      Alert.alert(
        "Signup failed",
        error?.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.company}>UrbanTales</Text>
          <Text style={styles.brand}>CampusFlow</Text>
          <Text style={styles.tagline}>Create your student account.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>
            Tell us about you so CampusFlow can personalize your dashboard.
          </Text>

          <View className="row">
            <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.label}>Full name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="John Doe"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                />
              </View>
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.label}>College</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  value={college}
                  onChangeText={setCollege}
                  placeholder="Your college name"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Campus email</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@campus.edu"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Create a strong password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.label}>DOB (YYYY-MM-DD)</Text>
              <Pressable
                style={styles.inputWrapper}
                onPress={() => setShowDobPicker(true)}
              >
                <TextInput
                  value={dob}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                  editable={false}
                  pointerEvents="none"
                />
              </Pressable>
              {showDobPicker && (
                <DateTimePicker
                  mode="date"
                  value={dobDate || new Date(2004, 0, 1)}
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={handleDobChange}
                  maximumDate={new Date()}
                />
              )}
            </View>

            <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.label}>Degree</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  value={degree}
                  onChangeText={setDegree}
                  placeholder="B.Tech"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.label}>Branch</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  value={branch}
                  onChangeText={setBranch}
                  placeholder="CSE"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                />
              </View>
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.label}>Year</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  value={year}
                  onChangeText={setYear}
                  placeholder="3"
                  placeholderTextColor="#9CA3AF"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <Pressable
            style={[styles.primaryButton, loading && { opacity: 0.7 }]}
            onPress={handleSignUp}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? "Creating account..." : "Create account"}
            </Text>
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable onPress={() => router.replace("/sign-in" as never)}>
              <Text style={styles.footerLink}>Sign in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 32,
    alignItems: "center",
  },
  header: {
    width: "100%",
    marginBottom: 20,
  },
  company: {
    fontSize: 13,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#9CA3AF",
    fontWeight: "600",
  },
  brand: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
    marginTop: 4,
  },
  tagline: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  card: {
    width: "100%",
    borderRadius: 20,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
    color: "#111827",
  },
  subtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 16,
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
    borderRadius: 14,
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
    marginTop: 12,
  },
  footerText: {
    fontSize: 13,
    color: "#6B7280",
  },
  footerLink: {
    fontSize: 13,
    color: "#2563EB",
    fontWeight: "600",
  },
});
