// app/slots.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { api } from "../src/services/api";

type Slot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "available" | "booked";
};

export default function StudentSlotsScreen() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);

  const loadSlots = async (date: string) => {
    try {
      setLoading(true);
      const res = await api.get("/slots", { params: { date } });
      setSlots(res.data || []);
    } catch (e: any) {
      console.log("Student load slots error", e?.response?.data || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots(selectedDate);
  }, [selectedDate]);

  const onDayPress = (day: { dateString: string }) => {
    setSelectedDate(day.dateString);
  };

  const bookSlot = async (slotId: string) => {
    try {
      await api.post(`/slots/${slotId}/book`);
      Alert.alert("Booked", "Your slot has been booked.");
      loadSlots(selectedDate);
    } catch (e: any) {
      console.log("Book slot error", e?.response?.data || e.message);
      Alert.alert(
        "Not available",
        e?.response?.data?.message ||
          "This slot is no longer available. Please choose another."
      );
    }
  };

  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: "#111827",
    },
  };

  return (
    <View style={styles.root}>
      <Text style={styles.heading}>Book meeting slot</Text>
      <Text style={styles.subHeading}>
        Pick a day and tap on an available slot to book it.
      </Text>

      <Calendar
        onDayPress={onDayPress}
        markedDates={markedDates}
        theme={{
          selectedDayBackgroundColor: "#111827",
          todayTextColor: "#111827",
          arrowColor: "#111827",
        }}
        style={styles.calendar}
      />

      <FlatList
        style={{ marginTop: 14 }}
        data={slots}
        keyExtractor={(s) => s._id}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>No slots for this day.</Text>
          ) : null
        }
        renderItem={({ item }) => {
          const isAvailable = item.status === "available";
          return (
            <Pressable
              disabled={!isAvailable}
              onPress={() => bookSlot(item._id)}
              style={[
                styles.slotRow,
                !isAvailable && styles.slotRowDisabled,
              ]}
            >
              <Text style={styles.slotTime}>
                {item.startTime} – {item.endTime}
              </Text>
              <Text
                style={[
                  styles.slotBadge,
                  isAvailable ? styles.slotBadgeFree : styles.slotBadgeBooked,
                ]}
              >
                {isAvailable ? "Available" : "Booked"}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F3F4F6", padding: 18, paddingTop: 80 },
  heading: { fontSize: 22, fontWeight: "700", color: "#111827" },
  subHeading: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 12,
  },
  calendar: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  slotRow: {
    marginTop: 8,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  slotRowDisabled: {
    opacity: 0.6,
  },
  slotTime: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  slotBadge: {
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  slotBadgeFree: {
    backgroundColor: "#DCFCE7",
    color: "#166534",
  },
  slotBadgeBooked: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },
  emptyText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 10,
  },
});
