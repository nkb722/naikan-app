import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { useFocusEffect } from "@react-navigation/native";
import { getAllEntries } from "../db/database";
import { getDailyChart, getMoonPhaseLabel } from "../astrology/astrology";
import { JournalEntry } from "../types";

const MOOD_EMOJIS = ["😞", "🙁", "😐", "🙂", "😊"];

export default function CalendarScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setEntries(getAllEntries());
    }, [])
  );

  const markedDates = entries.reduce((acc, entry) => {
    acc[entry.date] = {
      marked: true,
      dotColor: "#B08968",
      ...(entry.date === selectedDate
        ? { selected: true, selectedColor: "#EAD9C5" }
        : {}),
    };
    return acc;
  }, {} as Record<string, any>);

  if (selectedDate && !markedDates[selectedDate]) {
    markedDates[selectedDate] = { selected: true, selectedColor: "#EAD9C5" };
  }

  const selectedEntry = selectedDate
    ? entries.find((e) => e.date === selectedDate)
    : undefined;

  const onDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const chartForSelected = selectedDate
    ? getDailyChart(new Date(selectedDate + "T12:00:00"))
    : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>カレンダー</Text>
      <View style={styles.calendarCard}>
        <Calendar
          markedDates={markedDates}
          onDayPress={onDayPress}
          theme={{
            backgroundColor: "#fff",
            calendarBackground: "#fff",
            todayTextColor: "#B08968",
            selectedDayBackgroundColor: "#EAD9C5",
            arrowColor: "#B08968",
            dotColor: "#B08968",
          }}
        />
      </View>

      {selectedDate && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{selectedDate}</Text>
          {chartForSelected && (
            <Text style={styles.subText}>
              月 {chartForSelected.moon.signJa} / {getMoonPhaseLabel(new Date(selectedDate + "T12:00:00"))}
            </Text>
          )}
          {selectedEntry ? (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.moodLine}>
                気分 {MOOD_EMOJIS[selectedEntry.mood - 1] ?? ""}
              </Text>
              {selectedEntry.gratitude ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>感謝したこと</Text>
                  <Text style={styles.sectionText}>{selectedEntry.gratitude}</Text>
                </View>
              ) : null}
              {selectedEntry.reflection ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>内観メモ</Text>
                  <Text style={styles.sectionText}>{selectedEntry.reflection}</Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={styles.noEntry}>この日の記録はまだありません</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF6F2" },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "700", color: "#4A3B33", marginBottom: 16 },
  calendarCard: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EAE0D8",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#EAE0D8",
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#4A3B33" },
  subText: { fontSize: 13, color: "#9A8A7E", marginTop: 4 },
  moodLine: { fontSize: 18, marginBottom: 4 },
  section: { marginTop: 10 },
  sectionLabel: { fontSize: 12, color: "#9A8A7E", marginBottom: 4 },
  sectionText: { fontSize: 14, color: "#4A3B33", lineHeight: 20 },
  noEntry: { fontSize: 13, color: "#9A8A7E", marginTop: 10 },
});
