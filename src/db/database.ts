import * as SQLite from "expo-sqlite";
import { BirthProfile, JournalEntry } from "../types";

const db = SQLite.openDatabaseSync("naikan.db");

export function initDatabase() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS journal_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      mood INTEGER NOT NULL,
      gratitude TEXT NOT NULL DEFAULT '',
      reflection TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS birth_profile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      birthDate TEXT NOT NULL,
      birthTime TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      placeName TEXT NOT NULL
    );
  `);
}

export function getEntryByDate(date: string): JournalEntry | null {
  const row = db.getFirstSync<JournalEntry>(
    "SELECT * FROM journal_entries WHERE date = ?",
    [date]
  );
  return row ?? null;
}

export function getAllEntries(): JournalEntry[] {
  return db.getAllSync<JournalEntry>(
    "SELECT * FROM journal_entries ORDER BY date DESC"
  );
}

export function upsertEntry(entry: {
  date: string;
  mood: number;
  gratitude: string;
  reflection: string;
}) {
  const existing = getEntryByDate(entry.date);
  if (existing) {
    db.runSync(
      "UPDATE journal_entries SET mood = ?, gratitude = ?, reflection = ? WHERE date = ?",
      [entry.mood, entry.gratitude, entry.reflection, entry.date]
    );
  } else {
    db.runSync(
      "INSERT INTO journal_entries (date, mood, gratitude, reflection, createdAt) VALUES (?, ?, ?, ?, ?)",
      [entry.date, entry.mood, entry.gratitude, entry.reflection, new Date().toISOString()]
    );
  }
}

export function deleteEntry(date: string) {
  db.runSync("DELETE FROM journal_entries WHERE date = ?", [date]);
}

export function getBirthProfile(): BirthProfile | null {
  const row = db.getFirstSync<BirthProfile>(
    "SELECT * FROM birth_profile ORDER BY id DESC LIMIT 1"
  );
  return row ?? null;
}

export function saveBirthProfile(profile: {
  birthDate: string;
  birthTime: string;
  latitude: number;
  longitude: number;
  placeName: string;
}) {
  db.runSync("DELETE FROM birth_profile");
  db.runSync(
    "INSERT INTO birth_profile (birthDate, birthTime, latitude, longitude, placeName) VALUES (?, ?, ?, ?, ?)",
    [profile.birthDate, profile.birthTime, profile.latitude, profile.longitude, profile.placeName]
  );
}
