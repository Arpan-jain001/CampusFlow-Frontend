import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

export default function ForgotPasswordOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = typeof params.email === "string" ? params.email : "";
  const [otp, setOtp] = useState("");
  const [verified, setVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const handleVerifyOtp = async () => {
    if (!otp) {
      Alert.alert("Missing code", "Please enter the verification code.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password/verify", {
        email,
        otp,
      });

      if (res.data?.ok) {
        setVerified(true);
        Alert.alert("Verified", "Code verified. Now set a new password.");
      } else if (res.data?.reason === "EXPIRED") {
        Alert.alert("Code expired", "The code has expired. Please resend.");
      } else {
        Alert.alert("Invalid code", "The verification code is not correct.");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Could not verify code, try again.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResendLoading(true);
      const res = await api.post("/auth/forgot-password/start", { email });
      if (res.data?.ok) {
        Alert.alert("A new code was emailed. Check inbox or spam folder.");
      } else {
        Alert.alert("Error", "Could not resend code. Try again.");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Could not resend code, try again.";
      Alert.alert("Error", msg);
    } finally {
      setResendLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!password || !confirm) {
      Alert.alert(
        "Missing password",
        "Please enter and confirm your new password."
      );
      return;
    }
    if (password !== confirm) {
      Alert.alert("Mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password/reset", {
        email,
        otp,
        password,
      });

      if (res.data?.ok) {
        Alert.alert("Password updated", "Sign in with your new password.", [
          {
            text: "Go to sign in",
            onPress: () => router.replace("/sign-in" as never),
          },
        ]);
      } else {
        Alert.alert("Error", "Could not reset password. Try again.");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Could not reset password, try again.";
      Alert.alert("Error", msg);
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
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>Verify code</Text>
          <Text style={styles.subtitle}>
            We&apos;ve sent a code to{" "}
            <Text style={styles.bold}>{email}</Text>. Enter it below to
            continue.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Verification code</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="6-digit code"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>
          </View>

          {!verified && (
            <Pressable
              style={[styles.primaryButton, loading && { opacity: 0.7 }]}
              onPress={handleVerifyOtp}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading ? "Verifying..." : "Verify code"}
              </Text>
            </Pressable>
          )}

          <Pressable
            style={styles.resendRow}
            onPress={handleResend}
            disabled={resendLoading}
          >
            <Text style={styles.resendText}>
              {resendLoading ? "Resending..." : "Didn&apos;t get the code? Resend"}
            </Text>
          </Pressable>

          {verified && (
            <>
              <View style={[styles.field, { marginTop: 16 }]}>
                <Text style={styles.label}>New password</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Create a strong password"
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

              <View style={styles.field}>
                <Text style={styles.label}>Confirm password</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    value={confirm}
                    onChangeText={setConfirm}
                    placeholder="Repeat new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showConfirm}
                    style={[styles.input, { paddingRight: 40 }]}
                  />
                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowConfirm((v) => !v)}
                  >
                    <Text style={styles.eyeText}>
                      {showConfirm ? "🙈" : "👁️"}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Pressable
                style={[styles.primaryButton, loading && { opacity: 0.7 }]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? "Saving..." : "Save new password"}
                </Text>
              </Pressable>
            </>
          )}

          <Pressable onPress={() => router.replace("/sign-in" as never)}>
            <Text style={styles.backLink}>← Back to sign in</Text>
          </Pressable>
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
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 32,
    alignItems: "center",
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
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 16,
  },
  bold: {
    fontWeight: "600",
    color: "#111827",
  },
  field: {
    marginBottom: 14,
  },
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
    backgroundColor: "#F9FAFB",
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 10,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "600",
    fontSize: 15,
  },
  resendRow: {
    marginBottom: 8,
  },
  resendText: {
    fontSize: 12,
    color: "#2563EB",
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
  backLink: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
});
