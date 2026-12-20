import { describe, expect, it } from 'vitest';
import { evaluateOrder, getEffectiveScenarioState } from './scoring';
import { FIXED_SCENARIOS, generateRandomScenario, pickScenarioEventId } from '../data/scenarios';
import { MENU_ITEMS } from '../data/menu';
import { ARCHETYPE_LIST } from '../data/coworkers';
import { EVENT_IDS } from '../data/events';

describe('Core Data Coverage', () => {
  it('has at least 16 individual items and 2 sets', () => {
    const sets = MENU_ITEMS.filter((i) => i.category === 'set');
    const individuals = MENU_ITEMS.filter((i) => i.category !== 'set');
    expect(individuals.length).toBeGreaterThanOrEqual(16);
    expect(sets.length).toBeGreaterThanOrEqual(2);
  });

  it('has at least 12 coworker archetypes, 6 fixed scenarios, and 6 events', () => {
    expect(ARCHETYPE_LIST.length).toBeGreaterThanOrEqual(12);
    expect(FIXED_SCENARIOS.length).toBe(6);
    expect(EVENT_IDS.length).toBeGreaterThanOrEqual(6);
  });
});

describe('Deterministic Seeded Generation', () => {
  it('produces identical scenario and event for the same seed', () => {
    const s1 = generateRandomScenario('酥脆-2026');
    const s2 = generateRandomScenario('酥脆-2026');
    expect(s1).toEqual(s2);
    expect(pickScenarioEventId(s1)).toBe(pickScenarioEventId(s2));
  });

  it('produces different scenarios for different seeds', () => {
    const s1 = generateRandomScenario('酥脆-1001');
    const s2 = generateRandomScenario('九層塔-9999');
    expect(s1.coworkers.map((c) => c.archetype)).not.toEqual(
      s2.coworkers.map((c) => c.archetype)
    );
  });
});

describe('Pure Scoring Engine & Balance', () => {
  const level1 = FIXED_SCENARIOS[0]; // 6 people, $1050
  const level2 = FIXED_SCENARIOS[1]; // 8 people, $1320 (includes no_spicy & seafood_allergy)
  const level3 = FIXED_SCENARIOS[2]; // 10 people, $1650 (includes 2 vegetarians)
  const level6 = FIXED_SCENARIOS[5]; // 30 people grouped, $4500

  it('is strictly deterministic (same input -> same output)', () => {
    const input = {
      scenario: level1,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 4 },
        { itemId: 'chicken_cutlet', quantity: 2 },
        { itemId: 'tempura', quantity: 3 },
        { itemId: 'plum_sweet_potato', quantity: 3 },
        { itemId: 'green_beans', quantity: 3 },
        { itemId: 'winter_melon_tea', quantity: 4 },
      ],
    };
    const r1 = evaluateOrder(input);
    const r2 = evaluateOrder(input);
    expect(r1).toEqual(r2);
  });

  it('rewards balanced order with 2+ stars on Level 1', () => {
    // 6 people, budget $1050
    // 4 popcorn_small ($260) + 2 chicken_cutlet ($170) = 6 mains ($430)
    // 2 tempura ($80) + 2 fries ($90) + 2 plum_sweet_potato ($100) + 2 green_beans ($90) + 2 grass_jelly ($90) + 3 winter_melon_tea ($105) + 1 rice_blood ($30) = $1015
    const balanced = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 4 },
        { itemId: 'chicken_cutlet', quantity: 2 },
        { itemId: 'tempura', quantity: 2 },
        { itemId: 'fries', quantity: 2 },
        { itemId: 'plum_sweet_potato', quantity: 2 },
        { itemId: 'green_beans', quantity: 2 },
        { itemId: 'grass_jelly', quantity: 2 },
        { itemId: 'winter_melon_tea', quantity: 3 },
        { itemId: 'rice_blood', quantity: 1 },
      ],
    });
    expect(balanced.metrics.customerTotal).toBeLessThanOrEqual(level1.budget);
    expect(balanced.stars).toBeGreaterThanOrEqual(2);
    expect(balanced.total).toBeGreaterThanOrEqual(750);
    expect(balanced.reasons.length).toBe(3);
  });

  it('scores cheap-snacks-only (low main coverage) significantly lower than balanced order', () => {
    const cheapSnacks = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'rice_blood', quantity: 10 }, // $300
        { itemId: 'tempura', quantity: 8 }, // $320
        { itemId: 'dried_tofu', quantity: 10 }, // $350
      ],
    });
    const balanced = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 4 },
        { itemId: 'chicken_cutlet', quantity: 2 },
        { itemId: 'tempura', quantity: 2 },
        { itemId: 'fries', quantity: 2 },
        { itemId: 'plum_sweet_potato', quantity: 2 },
        { itemId: 'green_beans', quantity: 2 },
        { itemId: 'grass_jelly', quantity: 2 },
        { itemId: 'winter_melon_tea', quantity: 3 },
      ],
    });
    expect(cheapSnacks.metrics.mainCoverageRatio).toBe(0);
    expect(cheapSnacks.total).toBeLessThan(balanced.total - 150);
  });

  it('heavily penalizes restriction violations (no_spicy / seafood_allergy / vegetarian) and explains why', () => {
    // 1) Level 2 (has no_spicy): order ONLY spicy mains
    const spicyViolated = evaluateOrder({
      scenario: level2,
      callsUsed: 0,
      orderLines: [{ itemId: 'spicy_cartilage', quantity: 8 }],
    });
    const noSpicyResult = spicyViolated.coworkerResults.find(
      (c) => c.archetypeLabel === '不吃辣'
    );
    expect(noSpicyResult?.restrictionViolated).toBe(true);
    expect(noSpicyResult!.satisfaction).toBeLessThanOrEqual(20);
    expect(spicyViolated.restrictionPenalty).toBeGreaterThan(0);
    expect(spicyViolated.reasons.some((r) => r.includes('禁忌'))).toBe(true);

    // 2) Level 2 (has seafood_allergy): order ONLY seafood mains
    const seafoodViolated = evaluateOrder({
      scenario: level2,
      callsUsed: 0,
      orderLines: [{ itemId: 'fried_squid', quantity: 8 }],
    });
    const seafoodResult = seafoodViolated.coworkerResults.find(
      (c) => c.archetypeLabel === '海鮮過敏'
    );
    expect(seafoodResult?.restrictionViolated).toBe(true);
    expect(seafoodResult!.satisfaction).toBeLessThanOrEqual(20);

    // 3) Level 3 (has 2 vegetarians): order ONLY meat mains
    const vegViolated = evaluateOrder({
      scenario: level3,
      callsUsed: 0,
      orderLines: [{ itemId: 'popcorn_small', quantity: 10 }],
    });
    const vegViolatedList = vegViolated.coworkerResults.filter(
      (c) => c.archetypeLabel === '素食者' && c.restrictionViolated
    );
    expect(vegViolatedList.length).toBe(2);
    expect(vegViolated.reasons.some((r) => r.includes('禁忌'))).toBe(true);
  });

  it('handles vegetarians properly when soy/mushroom mains are provided', () => {
    // Level 3 has 2 vegetarians and 8 non-vegetarians
    const goodVegOrder = evaluateOrder({
      scenario: level3,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 5 },
        { itemId: 'chicken_cutlet', quantity: 3 },
        { itemId: 'baiye_tofu', quantity: 2 },
        { itemId: 'king_oyster', quantity: 2 },
        { itemId: 'tempura', quantity: 3 },
        { itemId: 'fries', quantity: 3 },
        { itemId: 'green_beans', quantity: 3 },
        { itemId: 'plum_sweet_potato', quantity: 2 },
        { itemId: 'winter_melon_tea', quantity: 4 },
      ],
    });
    const vegResults = goodVegOrder.coworkerResults.filter(
      (r) => r.archetypeLabel === '素食者'
    );
    expect(vegResults.length).toBe(2);
    for (const v of vegResults) {
      expect(v.restrictionViolated).toBe(false);
      expect(v.hasMain).toBe(true);
      expect(v.satisfaction).toBeGreaterThanOrEqual(75);
    }
  });

  it('counts gifted items toward giftCost, not customerTotal, and deducts time for phone calls', () => {
    const state0 = getEffectiveScenarioState(level1, 0);
    const state2 = getEffectiveScenarioState(level1, 2);
    expect(state2.timeLimitMinutes).toBe(state0.timeLimitMinutes - 8);

    const res = evaluateOrder({
      scenario: level1,
      callsUsed: 2,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 6 },
        { itemId: 'green_beans', quantity: 2, gifted: true },
      ],
    });
    expect(res.metrics.customerTotal).toBe(6 * 65);
    expect(res.metrics.giftCost).toBeGreaterThan(0);
    expect(res.giftAdjustment).toBeGreaterThan(0);
  });

  it('supports 30-person grouped scenario cleanly', () => {
    const res = evaluateOrder({
      scenario: level6,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 15 },
        { itemId: 'chicken_cutlet', quantity: 10 },
        { itemId: 'baiye_tofu', quantity: 5 },
        { itemId: 'king_oyster', quantity: 5 },
        { itemId: 'tempura', quantity: 10 },
        { itemId: 'fries', quantity: 10 },
        { itemId: 'plum_sweet_potato', quantity: 8 },
        { itemId: 'green_beans', quantity: 10 },
      ],
    });
    expect(res.coworkerResults.length).toBe(5);
    expect(res.metrics.peopleCount).toBe(30);
    expect(res.stars).toBeGreaterThanOrEqual(2);
  });
});

describe('All 6 Fixed Levels Balance & Winnability', () => {
  it('Level 2 (有人不吃辣, 8人/$1320) reaches 2+ stars without triggering restrictions', () => {
    const level2 = FIXED_SCENARIOS[1];
    // Avoid spicy & seafood; 8 mains + sides within $1320
    const res = evaluateOrder({
      scenario: level2,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 5 }, // $325
        { itemId: 'chicken_cutlet', quantity: 3 }, // $255 -> 8 mains ($580)
        { itemId: 'tempura', quantity: 4 }, // $160
        { itemId: 'fries', quantity: 3 }, // $135
        { itemId: 'plum_sweet_potato', quantity: 3 }, // $150
        { itemId: 'green_beans', quantity: 3 }, // $135
        { itemId: 'winter_melon_tea', quantity: 3 }, // $105 -> total $1265
      ],
    });
    expect(res.metrics.customerTotal).toBeLessThanOrEqual(level2.budget);
    expect(res.restrictionPenalty).toBe(0);
    expect(res.stars).toBeGreaterThanOrEqual(2);
  });

  it('Level 3 (肉食派與素食者同桌, 10人/$1650) reaches 2+ stars with balanced meat + veg mains', () => {
    const level3 = FIXED_SCENARIOS[2];
    // 2 vegetarians + 8 meat eaters; avoid seafood for雅婷
    const res = evaluateOrder({
      scenario: level3,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 5 }, // $325
        { itemId: 'chicken_cutlet', quantity: 3 }, // $255 -> 8 meat mains
        { itemId: 'baiye_tofu', quantity: 3 }, // $135 -> veg main
        { itemId: 'king_oyster', quantity: 3 }, // $165 -> veg main
        { itemId: 'tempura', quantity: 4 }, // $160
        { itemId: 'fries', quantity: 4 }, // $180
        { itemId: 'plum_sweet_potato', quantity: 4 }, // $200
        { itemId: 'green_beans', quantity: 4 }, // $180 -> total $1600
      ],
    });
    expect(res.metrics.customerTotal).toBeLessThanOrEqual(level3.budget);
    expect(res.restrictionPenalty).toBe(0);
    expect(res.stars).toBeGreaterThanOrEqual(2);
  });

  it('Level 4 (庫存不夠了, 10人/$1600) respects stockOverrides and reaches 2+ stars', () => {
    const level4 = FIXED_SCENARIOS[3];
    // Stock caps: popcorn_small:3, popcorn_large:1, chicken_cutlet:2, chicken_drumstick:2, set_classic_solo:3
    // Use wings + capped mains + veg mains + gift green beans
    const res = evaluateOrder({
      scenario: level4,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 3 }, // $195
        { itemId: 'chicken_cutlet', quantity: 2 }, // $170
        { itemId: 'chicken_wings', quantity: 4 }, // $280 -> 9 meat mains
        { itemId: 'baiye_tofu', quantity: 3 }, // $135 -> 1 veg main + sides
        { itemId: 'king_oyster', quantity: 2 }, // $110
        { itemId: 'tempura', quantity: 4 }, // $160
        { itemId: 'fries', quantity: 4 }, // $180
        { itemId: 'plum_sweet_potato', quantity: 4 }, // $200
        { itemId: 'winter_melon_tea', quantity: 4 }, // $140 -> total $1570
        { itemId: 'green_beans', quantity: 2, gifted: true }, // gift cost $54
      ],
    });
    expect(res.metrics.customerTotal).toBeLessThanOrEqual(level4.budget);
    expect(res.restrictionPenalty).toBe(0);
    expect(res.stars).toBeGreaterThanOrEqual(2);
  });

  it('Level 5 (客人預算砍半, 12人/$1480) reaches 2+ stars under tight budget', () => {
    const level5 = FIXED_SCENARIOS[4];
    // 12 people (1 veg, 1 no_spicy, 1 seafood_allergy) within $1480
    const res = evaluateOrder({
      scenario: level5,
      callsUsed: 1,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 7 }, // $455
        { itemId: 'popcorn_large', quantity: 2 }, // $240 -> 11 meat mains ($695)
        { itemId: 'baiye_tofu', quantity: 3 }, // $135 -> veg main + sides
        { itemId: 'rice_blood', quantity: 5 }, // $150
        { itemId: 'tempura', quantity: 4 }, // $160
        { itemId: 'fries', quantity: 4 }, // $180
        { itemId: 'plum_sweet_potato', quantity: 3 }, // $150 -> total $1470
        { itemId: 'green_beans', quantity: 2, gifted: true }, // gift cost $54
      ],
    });
    expect(res.metrics.customerTotal).toBeLessThanOrEqual(level5.budget);
    expect(res.restrictionPenalty).toBe(0);
    expect(res.stars).toBeGreaterThanOrEqual(2);
  });
});

describe('Playtest Regression Fixes', () => {
  const level1 = FIXED_SCENARIOS[0]; // 6 people: classic_fan, meat_lover, small_appetite, big_eater, sweet_tooth, explorer

  it('gives sweet_tooth the grass_jelly and matches heavy mains to big_eater & light mains to small_appetite', () => {
    const res = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'chicken_cutlet', quantity: 1 }, // heavy main (34) -> big_eater
        { itemId: 'popcorn_small', quantity: 5 }, // light mains (24)
        { itemId: 'grass_jelly', quantity: 1 }, // sweet -> sweet_tooth
        { itemId: 'tempura', quantity: 2 },
        { itemId: 'fries', quantity: 2 },
        { itemId: 'green_beans', quantity: 2 },
      ],
    });
    const sweetTooth = res.coworkerResults.find((r) => r.archetypeLabel === '甜食控');
    const bigEater = res.coworkerResults.find((r) => r.archetypeLabel === '大食量');
    const smallAppetite = res.coworkerResults.find((r) => r.archetypeLabel === '小鳥胃');

    expect(sweetTooth?.assignedItems.some((i) => i.itemId === 'grass_jelly')).toBe(true);
    expect(bigEater?.assignedItems.some((i) => i.itemId === 'chicken_cutlet')).toBe(true);
    expect(smallAppetite?.assignedItems.some((i) => i.itemId === 'chicken_cutlet')).toBe(false);
  });

  it('never reports 80/80 waste when coworkers complain about over-stuffing', () => {
    const overstuffed = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'chicken_cutlet', quantity: 6 },
        { itemId: 'rice_blood', quantity: 10 },
        { itemId: 'fries', quantity: 6 },
      ],
    });
    const anyOverstuffedComplaint = overstuffed.coworkerResults.some((r) =>
      r.reaction.includes('浪費')
    );
    if (anyOverstuffedComplaint) {
      expect(overstuffed.metrics.wasteUnits).toBeGreaterThan(0);
      expect(overstuffed.waste).toBeLessThan(80);
    }
  });

  it('uses a smooth budget curve and allows fairness to reach 145+/150', () => {
    // 6 people, $1050 budget. Spend $995 (5.2% remaining -> 100/100) vs $970 (7.6% remaining -> ~96/100)
    const r5pct = evaluateOrder({
      scenario: level1,
      callsUsed: 0,
      orderLines: [
        { itemId: 'popcorn_small', quantity: 4 }, // 260
        { itemId: 'chicken_cutlet', quantity: 2 }, // 170
        { itemId: 'tempura', quantity: 3 }, // 120
        { itemId: 'fries', quantity: 3 }, // 135
        { itemId: 'plum_sweet_potato', quantity: 3 }, // 150
        { itemId: 'green_beans', quantity: 2 }, // 90
        { itemId: 'winter_melon_tea', quantity: 2 }, // 70 -> total 995 (5.2% left)
      ],
    });
    expect(r5pct.budgetUse).toBe(100);
    expect(r5pct.fairness).toBeGreaterThanOrEqual(145);
  });
});
