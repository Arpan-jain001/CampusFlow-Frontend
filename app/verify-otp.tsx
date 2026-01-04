// app/verify-otp.tsx
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Dimensions,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

const { width } = Dimensions.get("window");

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // Refs for OTP inputs
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const handleVerify = async () => {
    try {
      if (!email || !otp) {
        Alert.alert("Missing info", "Please enter email and OTP.");
        return;
      }
      setLoading(true);

      await api.post("/auth/verify-email", { email, otp });

      Alert.alert("Verified", "Email verified successfully.", [
        { text: "Continue to sign in", onPress: () => router.replace("/sign-in") },
      ]);
    } catch (error: any) {
      console.log("Verify error", error?.response?.data || error.message);
      Alert.alert(
        "Verification failed",
        error?.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      Alert.alert("Missing email", "Please enter your email first.");
      return;
    }

    try {
      setResendLoading(true);
      const res = await api.post("/auth/forgot-password/start", { email });

      if (res.data?.ok) {
        Alert.alert(
          "Code resent",
          "We’ve sent a new 6‑digit code. If it’s not in your inbox, check the spam or promotions folder."
        );
        setOtp("");
        otpRefs.current[0]?.focus();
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

  const handleOtpChange = (text: string, index: number) => {
    const chars = otp.split("");
    chars[index] = text;
    const newOtpString = chars.join("");
    setOtp(newOtpString);

    if (text && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number) => {
    if (otp.length <= index && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* soft gradient chips */}
      <View style={styles.backgroundGlowTop} />
      <View style={styles.backgroundGlowBottom} />

      <View style={styles.header}>
        <Text style={styles.company}>UrbanTales</Text>
        <Text style={styles.brand}>CampusFlow</Text>
        <Text style={styles.tagline}>
          Secure your account with a quick email check.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Verify your email</Text>
        <Text style={styles.subtitle}>
          Enter the 6‑digit code we emailed. If it's not in your inbox, check
          the spam or promotions folder.
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@campus.edu"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>OTP Code</Text>
        <View style={styles.otpContainer}>
          {Array.from({ length: 6 }, (_, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                otpRefs.current[index] = ref;
              }}
              style={[
                styles.otpInput,
                otp.length > index && styles.otpInputFilled,
              ]}
              maxLength={1}
              keyboardType="number-pad"
              onChangeText={(text) => handleOtpChange(text, index)}
              onKeyPress={() => handleKeyPress(index)}
              value={otp[index] || ""}
              textAlign="center"
              selectTextOnFocus
            />
          ))}
        </View>

        <View style={styles.resendRow}>
          <Text style={styles.resendLabel}>Didn’t get the code?</Text>
          <Pressable onPress={handleResend} disabled={resendLoading}>
            <Text style={styles.resendLink}>
              {resendLoading ? "Resending..." : "Resend OTP"}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.primaryButton, loading && { opacity: 0.7 }]}
          onPress={handleVerify}
          disabled={loading || otp.length !== 6}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Verifying..." : "Verify & continue"}
          </Text>
        </Pressable>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Typed the wrong email?</Text>
          <Pressable onPress={() => router.replace("/sign-up")}>
            <Text style={styles.footerLink}>Go back to sign up</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: "center",
  },
  backgroundGlowTop: {
    position: "absolute",
    top: -80,
    right: -60,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 999,
    backgroundColor: "rgba(59,130,246,0.16)",
  } as any,
  backgroundGlowBottom: {
    position: "absolute",
    bottom: -90,
    left: -70,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 999,
    backgroundColor: "rgba(236,72,153,0.16)",
  } as any,
  header: {
    width: "100%",
    marginBottom: 18,
  },
  company: {
    fontSize: 13,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#9CA3AF",
    fontWeight: "600",
  },
  brand: {
    fontSize: 28,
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
    borderRadius: 22,
    padding: 24,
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
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    fontSize: 16,
    color: "#111827",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  otpInput: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  otpInputFilled: {
    borderColor: "#22C55E",
    backgroundColor: "#F0FDF4",
    shadowOpacity: 0.15,
  },
  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 4,
  },
  resendLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  resendLink: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "600",
    marginLeft: 4,
  },
  primaryButton: {
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "#F9FAFB",
    fontWeight: "700",
    fontSize: 16,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
    marginTop: 20,
    flexWrap: "wrap",
  },
  footerText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  footerLink: {
    fontSize: 13,
    color: "#2563EB",
    fontWeight: "600",
  },
});
