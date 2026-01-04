// app/about-contact.tsx
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function AboutContactScreen() {
  const router = useRouter();

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslate = useRef(new Animated.Value(20)).current;
  const cardScale = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(headerTranslate, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(cardScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 6,
      }),
    ]).start();
  }, []);

  const openMail = () => {
    Linking.openURL(
      "mailto:arpanjain00123@gmail.com?subject=CampusFlow%20Feedback"
    );
  };

  const openLinkedIn = () => {
    Linking.openURL("https://www.linkedin.com/in/arpan-jain-42386b2a7");
  };

  const openPortfolio = () => {
    Linking.openURL("https://arpanjain001-portfolio.vercel.app/");
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Soft background gradient */}
      <LinearGradient
        colors={["#E0F2FE", "#F5F3FF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.bgGradient}
      />

      <Animated.View
        style={[
          styles.headerBlock,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslate }],
          },
        ]}
      >
        <Text style={styles.kicker}>About CampusFlow</Text>
        <Text style={styles.heroTitle}>Built by Arpan Jain</Text>
        <Text style={styles.heroSubtitle}>
          Founder of UrbanTales and B.Tech CSE 3rd year student at GLA
          University, Mathura — designing tools that make campus life calmer,
          not noisier.
        </Text>
      </Animated.View>

      {/* Creator card */}
      <Animated.View
        style={[
          styles.card,
          styles.creatorCard,
          { transform: [{ scale: cardScale }] },
        ]}
      >
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>A</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.creatorName}>Arpan Jain</Text>
          <Text style={styles.creatorRole}>Founder · UrbanTales</Text>
          <Text style={styles.creatorMeta}>
            B.Tech CSE · 3rd Year · GLA University, Mathura
          </Text>
        </View>
      </Animated.View>

      {/* Why CampusFlow exists */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Why CampusFlow?</Text>
        <Text style={styles.body}>
          CampusFlow replaces scattered WhatsApp messages, random notebooks and
          forgotten deadlines with one calm, structured space.
        </Text>
        <Text style={styles.body}>
          Instead of chasing updates from faculty and friends, everything from
          tasks to quizzes and meeting slots flows into a single clear timeline.
        </Text>

        <View style={styles.benefitPillsRow}>
          <View style={styles.benefitPill}>
            <Text style={styles.benefitPillTitle}>Clarity</Text>
            <Text style={styles.benefitPillText}>
              See today, this week and upcoming work at a glance.
            </Text>
          </View>
          <View style={styles.benefitPill}>
            <Text style={styles.benefitPillTitle}>Consistency</Text>
            <Text style={styles.benefitPillText}>
              Build a simple daily check‑in habit that keeps you ahead.
            </Text>
          </View>
          <View style={styles.benefitPill}>
            <Text style={styles.benefitPillTitle}>Trust</Text>
            <Text style={styles.benefitPillText}>
              Faculty and admins can monitor fairly and share updates instantly.
            </Text>
          </View>
        </View>
      </View>

      {/* What you get */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>What do you get?</Text>
        <View style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.body}>
            A tasks dashboard that shows today, upcoming and overdue items
            clearly.
          </Text>
        </View>
        <View style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.body}>
            Subject‑wise notes, events, assignments and quizzes in one
            consistent design.
          </Text>
        </View>
        <View style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.body}>
            Admin‑verified meeting slots so you never clash with someone else&apos;s
            booking.
          </Text>
        </View>
        <View style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.body}>
            A live activity feed so nothing important quietly slips past you.
          </Text>
        </View>
      </View>

      {/* Contact + links */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Reach out to Arpan</Text>
        <Text style={styles.body}>
          Have ideas, found a bug or want CampusFlow at your institute? Send a
          short note — every genuine message is read.
        </Text>

        <Pressable style={styles.primaryButton} onPress={openMail}>
          <Text style={styles.primaryButtonText}>
            Email arpanjain00123@gmail.com
          </Text>
        </Pressable>

        <View style={styles.rowButtons}>
          <Pressable style={styles.linkedInButton} onPress={openLinkedIn}>
            <Text style={styles.linkedInIcon}>in</Text>
            <Text style={styles.linkedInText}>LinkedIn</Text>
          </Pressable>

          <Pressable style={styles.portfolioButton} onPress={openPortfolio}>
            <Text style={styles.portfolioText}>Portfolio site</Text>
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Product</Text>
          <Text style={styles.metaValue}>CampusFlow · UrbanTales</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Focus</Text>
          <Text style={styles.metaValue}>
            Students, faculty & campus teams
          </Text>
        </View>
      </View>

      {/* Back to app CTA */}
      <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
        <Text style={styles.secondaryButtonText}>Back to CampusFlow</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6" },
  content: {
    paddingHorizontal: 18,
    paddingTop: 72,
    paddingBottom: 40,
  },
  bgGradient: {
    position: "absolute",
    top: -140,
    left: -80,
    right: -80,
    height: 260,
    borderBottomLeftRadius: 999,
    borderBottomRightRadius: 999,
    opacity: 0.9,
  },
  headerBlock: {
    marginBottom: 18,
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 1.3,
    textTransform: "uppercase",
    color: "#6B7280",
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginTop: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 6,
    lineHeight: 19,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  creatorCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  avatarInitial: {
    fontSize: 26,
    fontWeight: "800",
    color: "#E5F0FF",
  },
  creatorName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  creatorRole: {
    fontSize: 13,
    color: "#4F46E5",
    marginTop: 2,
  },
  creatorMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 6,
  },
  body: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 19,
    marginBottom: 4,
  },
  benefitPillsRow: {
    marginTop: 8,
    rowGap: 8,
  },
  benefitPill: {
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "rgba(59,130,246,0.35)",
    marginBottom: 6,
  },
  benefitPillTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1D4ED8",
    marginBottom: 2,
  },
  benefitPillText: {
    fontSize: 12,
    color: "#4B5563",
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  bulletDot: {
    fontSize: 14,
    color: "#2563EB",
    marginRight: 6,
    marginTop: 1,
  },
  primaryButton: {
    marginTop: 10,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "#F97316",
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  rowButtons: {
    flexDirection: "row",
    marginTop: 8,
    columnGap: 8,
  },
  linkedInButton: {
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: "#0A66C2",
    flexDirection: "row",
    alignItems: "center",
  },
  linkedInIcon: {
    fontSize: 14,
    fontWeight: "800",
    color: "#F9FAFB",
    marginRight: 6,
  },
  linkedInText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#F9FAFB",
  },
  portfolioButton: {
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
  },
  portfolioText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4338CA",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  metaLabel: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  metaValue: {
    fontSize: 12,
    color: "#374151",
  },
  secondaryButton: {
    marginTop: 6,
    alignSelf: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    paddingHorizontal: 18,
    paddingVertical: 9,
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
});
