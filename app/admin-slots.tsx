// app/admin-slots.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { Calendar } from "react-native-calendars";
import DateTimePicker from "@react-native-community/datetimepicker";
import { api } from "../src/services/api";

type Slot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "available" | "booked";
};

export default function AdminSlotsScreen() {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().substring(0, 10)
  );
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);

  const [timePickerMode, setTimePickerMode] = useState<"start" | "end" | null>(
    null
  );
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const loadSlots = async (date: string) => {
    try {
      setLoading(true);
      const res = await api.get("/slots", { params: { date } });
      setSlots(res.data || []);
    } catch (e: any) {
      console.log("Admin load slots error", e?.response?.data || e.message);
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

  const openTimePicker = (mode: "start" | "end") => {
    setTimePickerMode(mode);
    setTimePickerVisible(true);
  };

  const closeTimePicker = () => {
    setTimePickerVisible(false);
  };

  const handleTimeChange = (
    _event: any,
    date?: Date | undefined
  ) => {
    if (!timePickerVisible) return;
    if (Platform.OS === "android") {
      // Android pe picker close karna padta hai
      setTimePickerVisible(false);
    }
    if (!date) return;

    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    const value = `${hh}:${mm}`;

    if (timePickerMode === "start") {
      setStartTime(value);
    } else if (timePickerMode === "end") {
      setEndTime(value);
    }
  };

  const createSlot = async () => {
    if (!startTime || !endTime) {
      Alert.alert("Missing", "Select start and end time.");
      return;
    }
    try {
      await api.post("/slots", {
        date: selectedDate,
        startTime,
        endTime,
      });
      setStartTime("");
      setEndTime("");
      loadSlots(selectedDate);
    } catch (e: any) {
      console.log("Create slot error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not create slot."
      );
    }
  };

  const verifySlot = async (slotId: string) => {
    try {
      await api.patch(`/slots/${slotId}/verify`);
      loadSlots(selectedDate);
    } catch (e: any) {
      console.log("Verify slot error", e?.response?.data || e.message);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not verify slot."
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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Availability slots</Text>
        <Text style={styles.subHeading}>
          Pick a day, create slots and verify or free them for students.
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

        <View style={styles.formRow}>
          <Text style={styles.formLabel}>Create slot for {selectedDate}</Text>
          <View style={styles.timeRow}>
            <Pressable
              style={styles.timeInputButton}
              onPress={() => openTimePicker("start")}
            >
              <Text style={styles.timeInputText}>
                {startTime || "Start time"}
              </Text>
            </Pressable>
            <Pressable
              style={styles.timeInputButton}
              onPress={() => openTimePicker("end")}
            >
              <Text style={styles.timeInputText}>{endTime || "End time"}</Text>
            </Pressable>
            <Pressable style={styles.createButton} onPress={createSlot}>
              <Text style={styles.createButtonText}>Add</Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          style={{ marginTop: 14 }}
          data={slots}
          scrollEnabled={false}
          keyExtractor={(s) => s._id}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>No slots for this day yet.</Text>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={styles.slotCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.slotTitle}>
                  {item.startTime} – {item.endTime}
                </Text>
                <Text
                  style={[
                    styles.slotStatus,
                    item.status === "available"
                      ? styles.slotAvailable
                      : styles.slotBooked,
                  ]}
                >
                  {item.status === "available" ? "Available" : "Booked"}
                </Text>
              </View>

              {item.status === "booked" ? (
                <Pressable
                  style={styles.freeButton}
                  onPress={() => verifySlot(item._id)}
                >
                  <Text style={styles.freeButtonText}>Mark free</Text>
                </Pressable>
              ) : (
                <View style={styles.badgeFree}>
                  <Text style={styles.badgeFreeText}>Free</Text>
                </View>
              )}
            </View>
          )}
        />
      </ScrollView>

      {timePickerVisible && (
        <DateTimePicker
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          value={new Date()}
          onChange={handleTimeChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  scrollContent: {
    padding: 18,
    paddingTop: 80,
    paddingBottom: 24,
  },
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
    marginBottom: 12,
  },
  formRow: {
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  formLabel: { fontSize: 13, color: "#111827", marginBottom: 8 },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
  },
  timeInputButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: "#F9FAFB",
    justifyContent: "center",
  },
  timeInputText: {
    fontSize: 12,
    color: "#111827",
  },
  createButton: {
    borderRadius: 999,
    backgroundColor: "#111827",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  createButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#F9FAFB",
  },
  slotCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  slotTitle: { fontSize: 14, fontWeight: "600", color: "#111827" },
  slotStatus: { fontSize: 12, marginTop: 2 },
  slotAvailable: { color: "#16A34A" },
  slotBooked: { color: "#DC2626" },
  freeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#EEF2FF",
  },
  freeButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#4F46E5",
  },
  badgeFree: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
  },
  badgeFreeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#166534",
  },
  emptyText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
  },
});
