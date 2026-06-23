import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getDailyChart, getMoonPhaseLabel, getReflectionPromptFromSign } from "../astrology/astrology";
import { getEntryByDate, upsertEntry } from "../db/database";
import { DailyChart } from "../types";

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const MOOD_EMOJIS = ["😞", "🙁", "😐", "🙂", "😊"];

export default function TodayScreen() {
  const [chart, setChart] = useState<DailyChart | null>(null);
  const [moonPhase, setMoonPhase] = useState("");
  const [mood, setMood] = useState(3);
  const [gratitude, setGratitude] = useState("");
  const [reflection, setReflection] = useState("");
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const now = new Date();
      setChart(getDailyChart(now));
      setMoonPhase(getMoonPhaseLabel(now));
      const existing = getEntryByDate(todayStr());
      if (existing) {
        setMood(existing.mood);
        setGratitude(existing.gratitude);
        setReflection(existing.reflection);
      }
    }, [])
  );

  const handleSave = () => {
    upsertEntry({ date: todayStr(), mood, gratitude, reflection });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.dateLabel}>{todayStr()}</Text>

      {chart && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日の星模様</Text>
          <Text style={styles.moonPhase}>{moonPhase}</Text>
          <View style={styles.planetRow}>
            <Text style={styles.planetText}>☀️ 太陽 {chart.sun.signJa}</Text>
            <Text style={styles.planetText}>🌙 月 {chart.moon.signJa}</Text>
          </View>
          <View style={styles.planetRow}>
            <Text style={styles.planetText}>☿ 水星 {chart.mercury.signJa}</Text>
            <Text style={styles.planetText}>♀ 金星 {chart.venus.signJa}</Text>
          </View>
          <Text style={styles.message}>{getReflectionPromptFromSign(chart.moon.signJa)}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日の気分</Text>
        <View style={styles.moodRow}>
          {MOOD_EMOJIS.map((emoji, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.moodButton, mood === i + 1 && styles.moodButtonActive]}
              onPress={() => setMood(i + 1)}
            >
              <Text style={styles.moodEmoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>感謝したこと</Text>
        <TextInput
          style={styles.textArea}
          value={gratitude}
          onChangeText={setGratitude}
          placeholder="今日、ありがたいと感じたことを書いてみましょう"
          multiline
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>内観メモ</Text>
        <Text style={styles.hint}>
          してもらったこと / して返したこと / 迷惑をかけたこと
        </Text>
        <TextInput
          style={[styles.textArea, { minHeight: 120 }]}
          value={reflection}
          onChangeText={setReflection}
          placeholder="今日の自分を、ゆっくり振り返ってみましょう"
          multiline
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{saved ? "保存しました" : "記録する"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF6F2" },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  dateLabel: { fontSize: 14, color: "#9A8A7E", marginBottom: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EAE0D8",
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#4A3B33", marginBottom: 8 },
  moonPhase: { fontSize: 13, color: "#B08968", marginBottom: 10 },
  planetRow: { flexDirection: "row", gap: 16, marginBottom: 6 },
  planetText: { fontSize: 14, color: "#5C4A3F" },
  message: { fontSize: 13, color: "#7A6A60", marginTop: 10, lineHeight: 20 },
  moodRow: { flexDirection: "row", justifyContent: "space-between" },
  moodButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5EFE8",
  },
  moodButtonActive: { backgroundColor: "#EAD9C5" },
  moodEmoji: { fontSize: 22 },
  hint: { fontSize: 12, color: "#9A8A7E", marginBottom: 8 },
  textArea: {
    minHeight: 80,
    backgroundColor: "#FAF6F2",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#4A3B33",
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#B08968",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
