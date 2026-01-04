// E:\CampusFlow\campusflow-mobile\app\quiz-attempt.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  Animated,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

// ----- Time helpers (IST + 12h) -----
function toIST(dateStr: string) {
  const d = new Date(dateStr);
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  return new Date(utc + 330 * 60000);
}

function fmtDateTime(d: string) {
  const date = toIST(d);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hourStr = String(hours).padStart(2, "0");

  return `${day}/${month}/${year} ${hourStr}:${minutes} ${ampm}`;
}

// ------------------------------------

export default function QuizAttemptScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const quizId = params.id;

  const [quiz, setQuiz] = useState<any | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fadeIn = useRef(new Animated.Value(0)).current;

  // Load quiz / existing attempt
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/quizzes/${quizId}/attempt`);

        if (res.data.existingResult?.status === "submitted") {
          router.replace({
            pathname: "/quiz-result",
            params: { id: quizId },
          } as never);
          return;
        }

        const q = res.data.quiz;
        setQuiz(q);
        setAnswers(Array(q.questions.length).fill(null));
        setSecondsLeft(q.durationMinutes * 60);

        fadeIn.setValue(0);
        Animated.timing(fadeIn, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }).start();
      } catch (e: any) {
        const status = e?.response?.data?.status;
        console.log("Quiz attempt error", status, e?.response?.data);

        if (status === "UPCOMING") {
          const startTimeIst = e?.response?.data?.startTime
            ? fmtDateTime(e.response.data.startTime)
            : "the scheduled time";

          Alert.alert(
            "Quiz not started",
            "This quiz will start at " + startTimeIst + " (IST)",
            [{ text: "OK", onPress: () => router.back() }]
          );
        } else if (status === "ENDED") {
          Alert.alert("⏰ Quiz Ended", "This quiz has ended.", [
            { text: "OK", onPress: () => router.back() },
          ]);
        } else {
          Alert.alert("Error", "Could not load quiz.");
        }
      }
    })();
  }, [quizId]);

  // Timer
  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((s) => (s !== null ? s - 1 : s));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[currentIndex] = optionIndex;
      return copy;
    });
  };

  const handleSubmit = async (auto = false) => {
    if (!quiz || loading) return;

    try {
      setLoading(true);

      const res = await api.post(`/quizzes/${quizId}/submit`, {
        answers,
      });

      if (!auto) {
        Alert.alert("Submitted", "Your quiz has been submitted.", [
          {
            text: "View Results",
            onPress: () => {
              router.replace({
                pathname: "/quiz-result",
                params: { id: quizId },
              } as never);
            },
          },
        ]);
      } else {
        router.replace({
          pathname: "/quiz-result",
          params: { id: quizId },
        } as never);
      }
    } catch (e: any) {
      console.log("Submit error:", e?.response?.data || e.message);
      Alert.alert(
        "Submission failed",
        e?.response?.data?.message ||
          "Could not submit quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (s: number | null) => {
    if (s === null) return "--:--";
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec
      .toString()
      .padStart(2, "0")}`;
  };

  if (!quiz) {
    return (
      <View style={styles.loadingRoot}>
        <Text style={styles.loadingText}>Loading quiz...</Text>
      </View>
    );
  }

  const q = quiz.questions[currentIndex];
  const timeAlert = secondsLeft !== null && secondsLeft < 300;

  return (
    <View style={styles.root}>
      {/* Header strip */}
      <View style={[styles.header, timeAlert && styles.headerAlert]}>
        <View style={styles.headerLeft}>
          <Text style={styles.quizTitle} numberOfLines={2}>
            {quiz.title}
          </Text>
          {quiz.subject ? (
            <Text style={styles.quizMeta}>{quiz.subject}</Text>
          ) : null}
          <Text style={styles.quizMetaSmall}>
            Ends at {fmtDateTime(quiz.endTime)} (IST)
          </Text>
        </View>
        <View
          style={[
            styles.timerPill,
            timeAlert && { backgroundColor: "#FEE2E2" },
          ]}
        >
          <Text
            style={[
              styles.timerLabel,
              timeAlert && { color: "#DC2626" },
            ]}
          >
            Time left
          </Text>
          <Text
            style={[
              styles.timerValue,
              timeAlert && { color: "#DC2626" },
            ]}
          >
            {formatTime(secondsLeft)}
          </Text>
        </View>
      </View>

      {/* Question sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            opacity: fadeIn,
            transform: [
              {
                translateY: fadeIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [16, 0],
                }),
              },
            ],
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Progress bar + counter */}
          <View style={styles.progressRow}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      ((currentIndex + 1) / quiz.questions.length) * 100
                    }%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              Q{currentIndex + 1}/{quiz.questions.length}
            </Text>
          </View>

          {/* Question card */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{q.questionText}</Text>

            {q.options?.map((opt: string, idx: number) => {
              const selected = answers[currentIndex] === idx;
              return (
                <Pressable
                  key={idx}
                  style={({ pressed }) => [
                    styles.option,
                    selected && styles.optionSelected,
                    pressed && { opacity: 0.9 },
                  ]}
                  onPress={() => handleSelectOption(idx)}
                >
                  <View
                    style={[
                      styles.optionBullet,
                      selected && styles.optionBulletSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionBulletText,
                        selected && styles.optionBulletTextSelected,
                      ]}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Answer dots */}
          <View style={styles.answerIndicator}>
            <Text style={styles.answerLabel}>Answered</Text>
            {answers.map((ans, i) => (
              <View
                key={i}
                style={[
                  styles.answerDot,
                  ans !== null && styles.answerDotFilled,
                  i === currentIndex && styles.answerDotCurrent,
                ]}
              />
            ))}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Bottom nav bar */}
      <View style={styles.bottomBar}>
        <Pressable
          style={[
            styles.navButton,
            currentIndex === 0 && styles.navButtonDisabled,
          ]}
          disabled={currentIndex === 0}
          onPress={() => setCurrentIndex((i) => i - 1)}
        >
          <Text style={styles.navButtonText}>← Previous</Text>
        </Pressable>

        {currentIndex < quiz.questions.length - 1 ? (
          <Pressable
            style={styles.navButtonPrimary}
            onPress={() => setCurrentIndex((i) => i + 1)}
          >
            <Text style={styles.navButtonPrimaryText}>Next →</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.submitButton, loading && { opacity: 0.7 }]}
            onPress={() => handleSubmit(false)}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? "Submitting..." : "Submit quiz"}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#E5E7EB" },
  loadingRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
  },
  loadingText: {
    fontSize: 14,
    color: "#6B7280",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerAlert: {
    backgroundColor: "#FEF2F2",
  },
  headerLeft: {
    flex: 1,
    paddingRight: 10,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  quizMeta: {
    fontSize: 13,
    color: "#2563EB",
    marginTop: 4,
  },
  quizMetaSmall: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  timerPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "flex-end",
  },
  timerLabel: {
    fontSize: 11,
    color: "#1D4ED8",
    marginBottom: 2,
  },
  timerValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D4ED8",
  },
  sheet: {
    flex: 1,
    marginTop: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 80,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
    marginRight: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2563EB",
  },
  progressText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  questionCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 3,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  optionBullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  optionBulletSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#2563EB",
  },
  optionBulletText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4B5563",
  },
  optionBulletTextSelected: {
    color: "#F9FAFB",
  },
  optionText: { fontSize: 14, color: "#111827", flex: 1 },
  optionTextSelected: { fontWeight: "600", color: "#1D4ED8" },
  answerIndicator: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
  },
  answerLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginRight: 8,
    fontWeight: "500",
  },
  answerDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#D1D5DB",
    marginRight: 4,
  },
  answerDotFilled: {
    backgroundColor: "#2563EB",
  },
  answerDotCurrent: {
    borderWidth: 1,
    borderColor: "#111827",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  navButton: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "500",
  },
  navButtonPrimary: {
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: "#2563EB",
  },
  navButtonPrimaryText: {
    fontSize: 13,
    color: "#F9FAFB",
    fontWeight: "600",
  },
  submitButton: {
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 999,
    backgroundColor: "#16A34A",
  },
  submitButtonText: {
    fontSize: 13,
    color: "#F9FAFB",
    fontWeight: "600",
  },
});
