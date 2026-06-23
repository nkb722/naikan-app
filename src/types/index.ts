export type JournalEntry = {
  id: number;
  date: string; // YYYY-MM-DD
  mood: number; // 1-5
  gratitude: string;
  reflection: string; // 内観メモ(してもらったこと/して返したこと/迷惑をかけたこと)
  createdAt: string;
};

export type BirthProfile = {
  id: number;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  latitude: number;
  longitude: number;
  placeName: string;
};

export const ZODIAC_SIGNS_JA = [
  "牡羊座",
  "牡牛座",
  "双子座",
  "蟹座",
  "獅子座",
  "乙女座",
  "天秤座",
  "蠍座",
  "射手座",
  "山羊座",
  "水瓶座",
  "魚座",
] as const;

export type PlanetPosition = {
  planetJa: string;
  signJa: string;
  longitude: number; // 0-360 ecliptic longitude
};

export type DailyChart = {
  sun: PlanetPosition;
  moon: PlanetPosition;
  mercury: PlanetPosition;
  venus: PlanetPosition;
  mars: PlanetPosition;
};
