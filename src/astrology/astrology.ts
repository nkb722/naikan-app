import * as Astronomy from "astronomy-engine";
import { DailyChart, PlanetPosition, ZODIAC_SIGNS_JA } from "../types";

function longitudeToSign(longitude: number): string {
  const normalized = ((longitude % 360) + 360) % 360;
  const index = Math.floor(normalized / 30);
  return ZODIAC_SIGNS_JA[index];
}

function geoEclipticLongitude(body: Astronomy.Body, date: Date): number {
  const vector = Astronomy.GeoVector(body, date, false);
  const ecliptic = Astronomy.Ecliptic(vector);
  return ecliptic.elon;
}

function planetPosition(planetJa: string, body: Astronomy.Body, date: Date): PlanetPosition {
  const longitude = geoEclipticLongitude(body, date);
  return {
    planetJa,
    signJa: longitudeToSign(longitude),
    longitude,
  };
}

export function getDailyChart(date: Date = new Date()): DailyChart {
  return {
    sun: planetPosition("太陽", Astronomy.Body.Sun, date),
    moon: planetPosition("月", Astronomy.Body.Moon, date),
    mercury: planetPosition("水星", Astronomy.Body.Mercury, date),
    venus: planetPosition("金星", Astronomy.Body.Venus, date),
    mars: planetPosition("火星", Astronomy.Body.Mars, date),
  };
}

export function getMoonPhaseLabel(date: Date = new Date()): string {
  const phaseAngle = Astronomy.MoonPhase(date); // 0-360, 0=new, 180=full
  const normalized = ((phaseAngle % 360) + 360) % 360;
  if (normalized < 22.5 || normalized >= 337.5) return "新月";
  if (normalized < 67.5) return "三日月";
  if (normalized < 112.5) return "上弦の月";
  if (normalized < 157.5) return "満ちゆく月";
  if (normalized < 202.5) return "満月";
  if (normalized < 247.5) return "欠けゆく月";
  if (normalized < 292.5) return "下弦の月";
  return "暁月";
}

const SIGN_MESSAGES_JA: Record<string, string> = {
  牡羊座: "新しいことを始める勢いが湧きやすい日。まず一歩動いてみましょう。",
  牡牛座: "じっくり腰を据えて取り組むのに向いている日。安心できる時間を大切に。",
  双子座: "言葉やコミュニケーションが活発になる日。誰かに気持ちを話してみても。",
  蟹座: "感情が動きやすい日。自分や身近な人をいたわる時間を持ちましょう。",
  獅子座: "自分を表現したくなる日。今日感じたことを正直に書いてみましょう。",
  乙女座: "整えること、見直すことに向いている日。小さな振り返りが力になります。",
  天秤座: "人との関わりやバランスを意識する日。誰かへの感謝を思い出してみて。",
  蠍座: "物事の奥にある本質を見つめたくなる日。深呼吸して内側に向き合いましょう。",
  射手座: "視野が広がりやすい日。少し先の未来に意識を向けてみましょう。",
  山羊座: "積み重ねてきたことの意味を感じやすい日。地道な努力を認めてあげて。",
  水瓶座: "新しい視点が得られやすい日。いつもと違う角度から今日を振り返ってみて。",
  魚座: "感受性が豊かになる日。心に浮かんだことをそのまま書き留めてみましょう。",
};

export function getReflectionPromptFromSign(signJa: string): string {
  return SIGN_MESSAGES_JA[signJa] ?? "今日の出来事を、ゆっくり振り返ってみましょう。";
}
