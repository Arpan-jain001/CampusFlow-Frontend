// app/quiz-result.tsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../src/services/api";

export default function QuizResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const quizId = params.id;
  const [result, setResult] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/quizzes/${quizId}/result`);
        setResult(res.data);
      } catch (e) {
        console.log("Load result error", e);
      }
    })();
  }, [quizId]);

  if (!result) {
    return (
      <View style={styles.loadingRoot}>
        <Text>Loading result...</Text>
      </View>
    );
  }

  const quiz = result.quiz;
  const percent = (
    (result.score / result.totalQuestions) *
    100
  ).toFixed(0);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.replace("/quizzes" as never)}>
          <Text style={styles.backText}>‹ Back to quizzes</Text>
        </Pressable>

        <Text style={styles.title}>{quiz.title}</Text>
        {quiz.subject ? (
          <Text style={styles.subject}>{quiz.subject}</Text>
        ) : null}

        <View style={styles.summaryCard}>
          <Text style={styles.scoreText}>{result.score}</Text>
          <Text style={styles.scoreLabel}>
            out of {result.totalQuestions} marks
          </Text>
          <Text style={styles.percentText}>{percent}% correct</Text>

          <View style={styles.row}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: "#16A34A" }]}>
                {result.correctCount}
              </Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: "#DC2626" }]}>
                {result.incorrectCount}
              </Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: "#6B7280" }]}>
                {result.notAttemptedCount}
              </Text>
              <Text style={styles.statLabel}>Not attempted</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Question review</Text>

        {quiz.questions.map((q: any, idx: number) => {
          const ans = result.answers.find(
            (a: any) => a.questionIndex === idx
          );
          const selected = ans?.selectedOptionIndex;
          return (
            <View key={idx} style={styles.questionCard}>
              <Text style={styles.questionTitle}>
                Q{idx + 1}. {q.questionText}
              </Text>
              {q.options?.map((opt: string, optIdx: number) => {
                const isRight = optIdx === q.correctOptionIndex;
                const isChosen = optIdx === selected;

                let bg = "#FFFFFF";
                let border = "#E5E7EB";
                let color = "#111827";

                if (isRight) {
                  bg = "#DCFCE7";
                  border = "#22C55E";
                }
                if (isChosen && !isRight) {
                  bg = "#FEE2E2";
                  border = "#EF4444";
                }

                return (
                  <View
                    key={optIdx}
                    style={[
                      styles.optionRow,
                      { backgroundColor: bg, borderColor: border },
                    ]}
                  >
                    <Text style={[styles.optionText, { color }]}>
                      {opt}
                    </Text>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
  loadingRoot: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { paddingHorizontal: 20, paddingTop: 80, paddingBottom: 40 },
  backText: { color: "#6B7280", fontSize: 13, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: "700", color: "#111827" },
  subject: { fontSize: 13, color: "#6B7280", marginBottom: 16 },
  summaryCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 20,
    alignItems: "center",
  },
  scoreText: { fontSize: 32, fontWeight: "800", color: "#111827" },
  scoreLabel: { fontSize: 13, color: "#6B7280" },
  percentText: { fontSize: 14, color: "#16A34A", marginTop: 4 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    width: "100%",
  },
  stat: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 16, fontWeight: "700" },
  statLabel: { fontSize: 12, color: "#6B7280" },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 10,
  },
  questionCard: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 10,
  },
  questionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  optionRow: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  optionText: { fontSize: 13 },
});
