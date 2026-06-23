import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { saveBirthProfile } from "../db/database";

type Props = {
  onDone: () => void;
};

function formatDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatTime(d: Date) {
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

const PRESET_PLACES = [
  { label: "東京", lat: 35.6812, lon: 139.7671 },
  { label: "大阪", lat: 34.6937, lon: 135.5023 },
  { label: "名古屋", lat: 35.1815, lon: 136.9066 },
  { label: "札幌", lat: 43.0618, lon: 141.3545 },
  { label: "福岡", lat: 33.5904, lon: 130.4017 },
];

export default function OnboardingScreen({ onDone }: Props) {
  const [birthDate, setBirthDate] = useState(new Date(1990, 0, 1));
  const [birthTime, setBirthTime] = useState(new Date(1990, 0, 1, 12, 0));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [placeName, setPlaceName] = useState("東京");
  const [latitude, setLatitude] = useState("35.6812");
  const [longitude, setLongitude] = useState("139.7671");

  const handleSave = () => {
    saveBirthProfile({
      birthDate: formatDate(birthDate),
      birthTime: formatTime(birthTime),
      latitude: parseFloat(latitude) || 0,
      longitude: parseFloat(longitude) || 0,
      placeName,
    });
    onDone();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>はじめに</Text>
      <Text style={styles.subtitle}>
        星読みのために、生まれた日時と場所を教えてください
      </Text>

      <Text style={styles.label}>生年月日</Text>
      <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
        <Text>{formatDate(birthDate)}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={birthDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, date) => {
            setShowDatePicker(false);
            if (date) setBirthDate(date);
          }}
        />
      )}

      <Text style={styles.label}>出生時刻(わからない場合は12:00のままでOK)</Text>
      <TouchableOpacity style={styles.input} onPress={() => setShowTimePicker(true)}>
        <Text>{formatTime(birthTime)}</Text>
      </TouchableOpacity>
      {showTimePicker && (
        <DateTimePicker
          value={birthTime}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, date) => {
            setShowTimePicker(false);
            if (date) setBirthTime(date);
          }}
        />
      )}

      <Text style={styles.label}>出生地</Text>
      <View style={styles.presetRow}>
        {PRESET_PLACES.map((p) => (
          <TouchableOpacity
            key={p.label}
            style={styles.presetButton}
            onPress={() => {
              setPlaceName(p.label);
              setLatitude(String(p.lat));
              setLongitude(String(p.lon));
            }}
          >
            <Text style={styles.presetText}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={styles.input}
        value={placeName}
        onChangeText={setPlaceName}
        placeholder="場所の名前"
      />
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.halfInput]}
          value={latitude}
          onChangeText={setLatitude}
          placeholder="緯度"
          keyboardType="numeric"
        />
        <TextInput
          style={[styles.input, styles.halfInput]}
          value={longitude}
          onChangeText={setLongitude}
          placeholder="経度"
          keyboardType="numeric"
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>はじめる</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF6F2" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontSize: 24, fontWeight: "700", color: "#4A3B33", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#7A6A60", marginBottom: 24 },
  label: { fontSize: 13, color: "#7A6A60", marginTop: 16, marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#EAE0D8",
  },
  row: { flexDirection: "row", gap: 12, marginTop: 10 },
  halfInput: { flex: 1 },
  presetRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  presetButton: {
    backgroundColor: "#F0E6DC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  presetText: { color: "#6B5747", fontSize: 13 },
  saveButton: {
    backgroundColor: "#B08968",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 32,
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
