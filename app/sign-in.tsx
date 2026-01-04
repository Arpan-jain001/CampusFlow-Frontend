// app/sign-in.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../src/services/api";
import { saveAuth } from "../src/auth/storage";

const { width } = Dimensions.get("window");

export default function SignInScreen() {
  const router = useRouter();
  const [role, setRole] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("Missing info", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/login", {
        email,
        password,
        role,
      });

      const { token, user } = res.data;
      await saveAuth(token, user);

      if (role === "admin") {
        router.replace("/home-admin" as never);
      } else {
        router.replace("/home" as never);
      }
    } catch (error: any) {
      console.log("Login error", error?.response?.data || error.message);
      Alert.alert(
        "Login failed",
        error?.response?.data?.message || "Invalid credentials."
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
      {/* Animated gradient circles */}
      <View style={styles.bgBlobBlue} />
      <View style={styles.bgBlobPink} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo + brand */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>CF</Text>
          </View>
          <Text style={styles.company}>UrbanTales</Text>
          <Text style={styles.brand}>CampusFlow</Text>
          <Text style={styles.tagline}>
            Organize your campus life with clarity.
          </Text>
        </View>

        {/* Floating glass card */}
        <View style={styles.card}>
          <Text style={styles.title}>Sign in</Text>
          <Text style={styles.subtitle}>
            Choose your role and continue where you left off.
          </Text>

          {/* Role toggle with animation-like press feedback */}
          <View style={styles.toggleContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.toggleButton,
                role === "user" && styles.toggleButtonActive,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
              onPress={() => {
                setRole("user");
                // autofill off: sirf role change
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  role === "user" && styles.toggleTextActive,
                ]}
              >
                Student
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.toggleButton,
                role === "admin" && styles.toggleButtonActive,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
              onPress={() => {
                setRole("admin");
                // autofill off: koi email/password set nahi
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  role === "admin" && styles.toggleTextActive,
                ]}
              >
                Admin
              </Text>
            </Pressable>
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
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

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                style={[styles.input, { paddingRight: 40 }]}
              />
              <Pressable
                style={styles.eyeButton}
                onPress={() => setShowPassword((v) => !v)}
              >
                <Text style={styles.eyeText}>
                  {showPassword ? "🙈" : "👁️"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Forgot password */}
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/forgot-password",
                params: { email: email || "" },
              } as never)
            }
            style={styles.forgotLinkWrapper}
          >
            <Text style={styles.forgotLink}>Forgot password?</Text>
          </Pressable>

          {/* CTA */}
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && { transform: [{ scale: 0.98 }] },
              loading && { opacity: 0.7 },
            ]}
            onPress={handleSignIn}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading
                ? "Signing in..."
                : `Continue as ${role === "user" ? "Student" : "Admin"}`}
            </Text>
          </Pressable>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Sign up */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New to CampusFlow?</Text>
            <Pressable onPress={() => router.push("/sign-up" as never)}>
              <Text style={styles.footerLink}>Create account</Text>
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
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
  },
  bgBlobBlue: {
    position: "absolute",
    top: -width * 0.3,
    right: -width * 0.2,
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: 999,
    backgroundColor: "rgba(59,130,246,0.25)",
  },
  bgBlobPink: {
    position: "absolute",
    bottom: -width * 0.4,
    left: -width * 0.3,
    width: width,
    height: width,
    borderRadius: 999,
    backgroundColor: "rgba(236,72,153,0.25)",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 32,
    alignItems: "center",
  },
  header: {
    width: "100%",
    marginBottom: 24,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(15,23,42,0.85)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  logoText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#E5E7EB",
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
    color: "#F9FAFB",
    marginTop: 4,
  },
  tagline: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 4,
  },
  card: {
    width: "100%",
    borderRadius: 24,
    padding: 20,
    backgroundColor: "rgba(15,23,42,0.95)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 20 },
    shadowRadius: 40,
    elevation: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
    color: "#F9FAFB",
  },
  subtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    marginBottom: 18,
  },
  toggleContainer: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 999,
    backgroundColor: "rgba(15,23,42,1)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.7)",
    marginBottom: 18,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: "center",
  },
  toggleButtonActive: {
    backgroundColor: "#F9FAFB",
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#9CA3AF",
  },
  toggleTextActive: {
    color: "#0F172A",
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: "#CBD5F5",
    marginBottom: 4,
  },
  inputWrapper: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.7)",
    backgroundColor: "rgba(15,23,42,0.9)",
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#F9FAFB",
  },
  eyeButton: {
    position: "absolute",
    right: 10,
    top: 8,
    height: 28,
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  eyeText: {
    fontSize: 18,
  },
  forgotLinkWrapper: {
    alignSelf: "flex-end",
    marginTop: 4,
    marginBottom: 8,
  },
  forgotLink: {
    fontSize: 12,
    color: "#60A5FA",
    fontWeight: "500",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    marginBottom: 16,
    marginTop: 12,
    shadowColor: "#1D4ED8",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 10,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    columnGap: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(148,163,184,0.5)",
  },
  dividerText: {
    fontSize: 11,
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
  },
  footerText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  footerLink: {
    fontSize: 13,
    color: "#60A5FA",
    fontWeight: "600",
  },
});
