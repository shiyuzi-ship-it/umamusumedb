import { describe, it, expect } from 'vitest';
import {
  parsePercent,
  signatureStatLabel,
  bestDistanceLabel,
  preferredStrategyLabel,
  growthFocusText,
  aptitudeListText,
  topGrowthStats,
  topDistances,
  topStrategies,
} from '../training-tips';

const pearl = {
  growth_rates: { speed: "10%", stamina: "0%", power: "0%", guts: "0%", wisdom: "20%" },
  aptitudes: { turf: "A", dirt: "F", sprint: "A", mile: "A", medium: "E", long: "G", escape: "C", lead: "A", between: "A", chase: "B" },
};

const naka = {
  growth_rates: { speed: "10%", stamina: "10%", power: "10%", guts: "0%", wisdom: "0%" },
  aptitudes: { turf: "A", dirt: "G", sprint: "G", mile: "C", medium: "A", long: "B", escape: "G", lead: "A", between: "A", chase: "D" },
};

const specialWeek = {
  growth_rates: { speed: "0%", stamina: "20%", power: "0%", guts: "0%", wisdom: "10%" },
};

describe('training tips from public growth rates and aptitudes', () => {
  it('parses percent strings', () => {
    expect(parsePercent("20%")).toBe(20);
    expect(parsePercent("10")).toBe(10);
    expect(parsePercent(undefined)).toBe(0);
  });

  it('uses Wisdom for Seeking the Pearl (Rocket☆Star), not the old Speed default', () => {
    expect(signatureStatLabel(pearl.growth_rates, "en")).toBe("Wisdom");
    expect(growthFocusText(pearl.growth_rates, "en")).toBe("Wisdom training (20% growth)");
    expect(growthFocusText(pearl.growth_rates, "ja")).toBe("賢さ特化（成長率 20%）");
    expect(bestDistanceLabel(pearl.aptitudes, "en")).toBe("Sprint / Mile");
    expect(preferredStrategyLabel(pearl.aptitudes, "en")).toBe("Pace Chaser / Late Surger");
    expect(aptitudeListText(topDistances(pearl.aptitudes, "en"), "Mile", "en")).toBe("Sprint and Mile (A)");
    expect(aptitudeListText(topStrategies(pearl.aptitudes, "ja"), "差し", "ja")).toBe("先行・差し（適性 A）");
  });

  it('lists tied growth stats for Nakayama Festa (Desperate Measures)', () => {
    expect(signatureStatLabel(naka.growth_rates, "en")).toBe("Speed / Stamina / Power");
    expect(growthFocusText(naka.growth_rates, "en")).toBe("Speed, Stamina, and Power training (each 10% growth)");
    expect(growthFocusText(naka.growth_rates, "ja")).toBe("スピード・スタミナ・パワー特化（いずれも成長率 10%）");
    expect(bestDistanceLabel(naka.aptitudes, "en")).toBe("Medium");
    expect(preferredStrategyLabel(naka.aptitudes, "en")).toBe("Pace Chaser / Late Surger");
    expect(topGrowthStats(naka.growth_rates).map((r) => r.key)).toEqual(["speed", "stamina", "power"]);
    expect(topDistances(naka.aptitudes).map((r) => r.key)).toEqual(["medium"]);
    expect(topStrategies(naka.aptitudes).map((r) => r.key)).toEqual(["lead", "between"]);
  });

  it('does not default Special Week (Special Dreamer) to Speed', () => {
    expect(signatureStatLabel(specialWeek.growth_rates, "en")).toBe("Stamina");
    expect(growthFocusText(specialWeek.growth_rates, "en")).toBe("Stamina training (20% growth)");
  });

  it('falls back safely when growth rates are missing', () => {
    expect(signatureStatLabel(undefined, "en")).toBe("Speed");
    expect(signatureStatLabel({}, "ja")).toBe("スピード");
    expect(bestDistanceLabel(undefined, "en")).toBe("Mile");
    expect(preferredStrategyLabel(undefined, "ja")).toBe("差し");
  });
});
