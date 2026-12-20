import type { ArchetypeId, Coworker, Scenario } from '../types/game';
import { ARCHETYPE_LIST, createCoworker } from './coworkers';
import { EVENT_IDS } from './events';
import { createRng, pickOne, shuffle } from '../utils/rng';

/**
 * 6 Fixed Scenarios for tutorial, progression, and acceptance testing.
 */
export const FIXED_SCENARIOS: Scenario[] = [
  // Level 1: 第一張團體單（教學關）
  {
    id: 'level-1',
    levelNumber: 1,
    title: '第一張團體單',
    subtitle: '6 人・預算寬鬆・新手練習單',
    contactName: '企劃部小張',
    role: 'boss',
    people: 6,
    budget: 1050,
    askLimit: 2,
    timeLimitMinutes: 28,
    customerNote:
      '「哈囉老闆，我們這邊 6 個人要吃下午茶，預算 1050 隨你配，麻煩半小時內好喔！」',
    coworkers: [
      createCoworker('l1-c1', 'classic_fan', { name: '冠廷', revealed: true }),
      createCoworker('l1-c2', 'meat_lover', { name: '阿凱', revealed: true }),
      createCoworker('l1-c3', 'small_appetite', { name: '小芸', revealed: true }),
      createCoworker('l1-c4', 'big_eater', { name: '大明', revealed: true }),
      createCoworker('l1-c5', 'sweet_tooth', { name: '佳穎', revealed: false }),
      createCoworker('l1-c6', 'explorer', { name: '宇軒', revealed: false }),
    ],
    eventPool: ['boss_extra_budget', 'coworker_treats_drinks'],
    seed: 'FIXED-LEVEL-1',
  },

  // Level 2: 加班部門小聚（不劇透忌口）
  {
    id: 'level-2',
    levelNumber: 2,
    title: '加班部門小聚',
    subtitle: '8 人・第一次接陌生部門單',
    contactName: '行政窗口小陳',
    role: 'boss',
    people: 8,
    budget: 1320,
    askLimit: 2,
    timeLimitMinutes: 30,
    customerNote:
      '「老闆幫配 8 人份、預算 1320，剛收完錢就直接打來了，詳細口味我沒一一問，你先看著辦！」',
    coworkers: [
      createCoworker('l2-c1', 'no_spicy', { name: '志豪', revealed: false }),
      createCoworker('l2-c2', 'seafood_allergy', { name: '雅婷', revealed: false }),
      createCoworker('l2-c3', 'meat_lover', { name: '阿凱', revealed: true }),
      createCoworker('l2-c4', 'classic_fan', { name: '冠廷', revealed: true }),
      createCoworker('l2-c5', 'small_appetite', { name: '小芸', revealed: false }),
      createCoworker('l2-c6', 'anti_scramble', { name: '思妤', revealed: false }),
      createCoworker('l2-c7', 'sweet_tooth', { name: '佳穎', revealed: true }),
      createCoworker('l2-c8', 'budget_guardian', { name: '建宏', revealed: false }),
    ],
    eventPool: ['sudden_no_spicy', 'coworker_treats_drinks'],
    seed: 'FIXED-LEVEL-2',
  },

  // Level 3: 跨部門下午茶（不劇透葷素衝突）
  {
    id: 'level-3',
    levelNumber: 3,
    title: '跨部門下午茶',
    subtitle: '10 人・口味落差比想像中大',
    contactName: '福委主委阿林',
    role: 'boss',
    people: 10,
    budget: 1650,
    askLimit: 2,
    timeLimitMinutes: 38,
    customerNote:
      '「我們 10 個人要聚餐，預算 1650，裡面每個人吃的習慣差蠻多的，再麻煩老闆安排一下。」',
    coworkers: [
      createCoworker('l3-c1', 'vegetarian', { name: '佩珊', revealed: false }),
      createCoworker('l3-c2', 'vegetarian', { name: '宜庭', revealed: false }),
      createCoworker('l3-c3', 'meat_lover', { name: '阿凱', revealed: true }),
      createCoworker('l3-c4', 'big_eater', { name: '大明', revealed: true }),
      createCoworker('l3-c5', 'meat_lover', { name: '家豪', revealed: false }),
      createCoworker('l3-c6', 'seafood_allergy', { name: '雅婷', revealed: false }),
      createCoworker('l3-c7', 'latecomer', { name: '怡君', revealed: false }),
      createCoworker('l3-c8', 'explorer', { name: '宇軒', revealed: true }),
      createCoworker('l3-c9', 'small_appetite', { name: '小芸', revealed: false }),
      createCoworker('l3-c10', 'classic_fan', { name: '冠廷', revealed: false }),
    ],
    eventPool: ['extra_two_people', 'boss_extra_budget'],
    seed: 'FIXED-LEVEL-3',
  },

  // Level 4: 雨夜備料吃緊
  {
    id: 'level-4',
    levelNumber: 4,
    title: '雨夜備料吃緊',
    subtitle: '10 人・熱門主食快賣完，考驗替代',
    contactName: '老客人小吳',
    role: 'boss',
    people: 10,
    budget: 1600,
    askLimit: 2,
    timeLimitMinutes: 36,
    customerNote:
      '「老闆我們 10 人預算 1600，大家平常都吃鹹酥雞跟雞排，今天現場還有貨吧？」',
    coworkers: [
      createCoworker('l4-c1', 'classic_fan', { name: '冠廷', revealed: true }),
      createCoworker('l4-c2', 'meat_lover', { name: '阿凱', revealed: true }),
      createCoworker('l4-c3', 'big_eater', { name: '大明', revealed: false }),
      createCoworker('l4-c4', 'no_spicy', { name: '志豪', revealed: false }),
      createCoworker('l4-c5', 'vegetarian', { name: '佩珊', revealed: false }),
      createCoworker('l4-c6', 'anti_scramble', { name: '思妤', revealed: false }),
      createCoworker('l4-c7', 'latecomer', { name: '怡君', revealed: false }),
      createCoworker('l4-c8', 'sweet_tooth', { name: '佳穎', revealed: true }),
      createCoworker('l4-c9', 'explorer', { name: '宇軒', revealed: false }),
      createCoworker('l4-c10', 'budget_guardian', { name: '建宏', revealed: false }),
    ],
    stockOverrides: {
      popcorn_small: 3,
      popcorn_large: 1,
      chicken_cutlet: 2,
      chicken_drumstick: 2,
      set_classic_solo: 3,
    },
    eventPool: ['drumstick_sold_out', 'rain_delay'],
    seed: 'FIXED-LEVEL-4',
  },

  // Level 5: 客人預算砍半
  {
    id: 'level-5',
    levelNumber: 5,
    title: '客人預算砍半',
    subtitle: '12 人・每人不到 $125，精打細算',
    contactName: '會計部小周',
    role: 'boss',
    people: 12,
    budget: 1480,
    askLimit: 2,
    timeLimitMinutes: 38,
    customerNote:
      '「老闆不好意思，部門經費臨時砍半，12 個人只有 1480，看怎麼配比較剛好。」',
    coworkers: [
      createCoworker('l5-c1', 'budget_guardian', { name: '建宏', revealed: true }),
      createCoworker('l5-c2', 'meat_lover', { name: '阿凱', revealed: true }),
      createCoworker('l5-c3', 'big_eater', { name: '大明', revealed: false }),
      createCoworker('l5-c4', 'vegetarian', { name: '佩珊', revealed: false }),
      createCoworker('l5-c5', 'no_spicy', { name: '志豪', revealed: false }),
      createCoworker('l5-c6', 'seafood_allergy', { name: '雅婷', revealed: false }),
      createCoworker('l5-c7', 'anti_scramble', { name: '思妤', revealed: false }),
      createCoworker('l5-c8', 'small_appetite', { name: '小芸', revealed: true }),
      createCoworker('l5-c9', 'classic_fan', { name: '冠廷', revealed: false }),
      createCoworker('l5-c10', 'explorer', { name: '宇軒', revealed: false }),
      createCoworker('l5-c11', 'sweet_tooth', { name: '佳穎', revealed: false }),
      createCoworker('l5-c12', 'latecomer', { name: '怡君', revealed: false }),
    ],
    stockOverrides: {
      set_classic_solo: 4,
    },
    eventPool: ['extra_two_people', 'boss_extra_budget', 'rain_delay'],
    seed: 'FIXED-LEVEL-5',
  },

  // Level 6: 三十人的大單（群組呈現）
  {
    id: 'level-6',
    levelNumber: 6,
    title: '三十人的大單',
    subtitle: '30 人（5 組）・全公司慶功大考驗',
    contactName: '總務處阿誠',
    role: 'boss',
    people: 30,
    budget: 4500,
    askLimit: 2,
    timeLimitMinutes: 85,
    isGrouped: true,
    customerNote:
      '「我們全公司 30 人慶功、預算 4500，先幫你分好 5 組了，各組人比較雜，再麻煩你配！」',
    coworkers: [
      createCoworker('l6-g1', 'meat_lover', {
        name: '工程部（8人）',
        groupName: '工程部',
        groupSize: 8,
        revealed: true,
        publicClueOverride: '「剛上線完，今天要吃夠本」',
      }),
      createCoworker('l6-g2', 'classic_fan', {
        name: '業務部（7人）',
        groupName: '業務部',
        groupSize: 7,
        revealed: true,
        publicClueOverride: '「老樣子基本款就好」',
      }),
      createCoworker('l6-g3', 'vegetarian', {
        name: '設計組（5人）',
        groupName: '設計組',
        groupSize: 5,
        revealed: false,
        publicClueOverride: '「這組平常吃比較清淡」',
      }),
      createCoworker('l6-g4', 'no_spicy', {
        name: '行政與營運（5人）',
        groupName: '行政與營運',
        groupSize: 5,
        revealed: false,
        publicClueOverride: '「口味別太重，大家慢慢吃」',
      }),
      createCoworker('l6-g5', 'seafood_allergy', {
        name: '行銷企劃（5人）',
        groupName: '行銷企劃',
        groupSize: 5,
        revealed: false,
        publicClueOverride: '「東西多樣一點比較好拍」',
      }),
    ],
    stockOverrides: {
      popcorn_small: 25,
      popcorn_large: 16,
      chicken_cutlet: 18,
      chicken_drumstick: 16,
      chicken_wings: 18,
      fried_squid: 14,
      tempura: 24,
      rice_blood: 24,
      baiye_tofu: 22,
      dried_tofu: 22,
      green_beans: 22,
      broccoli: 20,
      king_oyster: 20,
      fries: 24,
      plum_sweet_potato: 22,
      set_classic_solo: 20,
      set_party_share: 10,
    },
    eventPool: ['drumstick_sold_out', 'rain_delay', 'boss_extra_budget'],
    seed: 'FIXED-LEVEL-6',
  },
];

const RANDOM_NOTES = [
  '「老闆你好！我們臨時想吃鹹酥雞，預算跟人數都給你了，拜託幫我們配得剛剛好！」',
  '「下午茶時間到！大家口味不太一樣，麻煩老闆發揮經驗幫我們安排！」',
  '「今天加班辛苦大家，預算固定、隨你配，但別讓有人看著空袋子發呆喔！」',
];

/**
 * Generates a reproducible random scenario from a seed string.
 * Same seed -> identical people, budget, coworkers, stock overrides, and event pool.
 */
export function generateRandomScenario(seed: string): Scenario {
  const rng = createRng(seed);
  const people = 7 + Math.floor(rng() * 6); // 7 to 12 people
  const perPersonBudget = 135 + Math.floor(rng() * 55); // NT$135 - NT$189 per person
  const budget = Math.round((people * perPersonBudget) / 10) * 10;

  const shuffledArchetypes = shuffle(rng, ARCHETYPE_LIST);
  const coworkers: Coworker[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < people; i++) {
    const archetype: ArchetypeId = shuffledArchetypes[i % shuffledArchetypes.length];
    const base = createCoworker(`rnd-${seed}-${i + 1}`, archetype, {
      nameIndex: Math.floor(rng() * 3),
      revealed: i < 2, // first 2 coworkers start revealed
    });

    // Ensure unique names in the same order
    let finalName = base.name;
    if (usedNames.has(finalName)) {
      finalName = `${base.name}${i + 1}`;
    }
    usedNames.add(finalName);

    coworkers.push({
      ...base,
      name: finalName,
    });
  }

  // Deterministic stock shortages on 1-2 popular items
  const shortageCandidates = [
    'popcorn_small',
    'chicken_cutlet',
    'chicken_drumstick',
    'set_classic_solo',
  ];
  const pickedShortage = pickOne(rng, shortageCandidates);
  const stockOverrides: Record<string, number> = {
    [pickedShortage]: 2 + Math.floor(rng() * 3),
  };

  // Pick deterministic event pool order
  const eventPool = shuffle(rng, EVENT_IDS).slice(0, 3);
  const customerNote = pickOne(rng, RANDOM_NOTES);

  return {
    id: `random-${seed}`,
    levelNumber: 0,
    title: `隨機挑戰 #${seed}`,
    subtitle: `${people} 人・預算 $${budget}・可重現種子碼`,
    role: 'boss',
    people,
    budget,
    askLimit: 2,
    timeLimitMinutes: 26 + Math.floor(people * 0.5),
    customerNote,
    coworkers,
    stockOverrides,
    eventPool,
    seed,
  };
}

/**
 * Deterministically picks the 0-1 event for a scenario based on its seed.
 */
export function pickScenarioEventId(scenario: Scenario): string | null {
  if (scenario.eventPool.length === 0) return null;
  const rng = createRng(`${scenario.seed}::event`);
  return pickOne(rng, scenario.eventPool);
}
