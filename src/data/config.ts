import type { Appetite, Tag } from '../types/game';

/**
 * Centralized game configuration: scoring weights, thresholds, time & budget rules.
 * No magic numbers in UI components.
 */
export const GAME_CONFIG = {
  /** Minutes consumed each time the boss calls the customer to confirm preferences */
  callTimeCostMinutes: 4,

  /** Satiety target bands per appetite (per single person) */
  appetiteBands: {
    small: { min: 18, ideal: 26, max: 36 },
    medium: { min: 26, ideal: 36, max: 48 },
    large: { min: 36, ideal: 48, max: 64 },
  } as Record<Appetite, { min: number; ideal: number; max: number }>,

  /** Individual satisfaction weights (sum = 100) */
  individualWeights: {
    satiety: 35,
    mainDish: 20,
    liked: 20,
    avoidDisliked: 10,
    fairness: 15,
  },

  /** Cap for individual satisfaction when a restriction (allergy/vegetarian/no-spicy) is violated */
  restrictionViolationCap: 18,

  /** Extra total-score penalty per person whose restriction is violated */
  restrictionViolationTotalPenalty: 55,

  /** Total score weights (sum = 1000) */
  totalWeights: {
    averageSatisfaction: 400,
    minSatisfaction: 200,
    fairness: 150,
    budgetUse: 100,
    waste: 80,
    variety: 70,
  },

  /** Star thresholds & ending messages */
  starThresholds: [
    { stars: 3 as const, minScore: 900, text: '大家都吃到了，而且不用搶。' },
    { stars: 2 as const, minScore: 750, text: '大致滿意，只有一兩個人在默默看著最後一塊。' },
    { stars: 1 as const, minScore: 550, text: '有吃到，但分配方式需要檢討。' },
    { stars: 0 as const, minScore: 0, text: '下次先問大家，再點餐。' },
  ],

  /** Gift (招待) cost ratio rules relative to customer budget */
  gift: {
    /** Gift cost is 60% of retail price as boss's ingredient cost */
    costMultiplier: 0.6,
    /** Ideal gift cost up to 8% of budget gives a small goodwill bonus */
    goodwillMaxRatio: 0.08,
    goodwillBonus: 15,
    /** Gift cost above 15% of budget starts hurting boss profit score */
    excessiveRatio: 0.15,
    maxProfitPenalty: 60,
  },

  /** Time overrun penalty (meaningful trade-off for rain/call time management) */
  overtimePenaltyPerMinute: 15,
  maxOvertimePenalty: 90,

  /** Tag labels in Traditional Chinese */
  tagLabels: {
    meat: '肉類',
    seafood: '海鮮',
    vegetable: '蔬菜',
    soy: '豆製品',
    sweet: '甜食',
    drink: '飲料',
    spicy: '辣味',
    classic: '經典',
    main: '主食',
    snack: '小點',
  } as Record<Tag, string>,

  categoryLabels: {
    all: '全部',
    main: '主食肉類',
    snack: '小點豆類',
    vegetable: '蔬菜炸物',
    sweet: '甜點飲料',
    set: '精選套餐',
  },

  appetiteLabels: {
    small: '小食量',
    medium: '中食量',
    large: '大食量',
  } as Record<Appetite, string>,
} as const;
