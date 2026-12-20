export type Tag =
  | 'meat'
  | 'seafood'
  | 'vegetable'
  | 'soy'
  | 'sweet'
  | 'drink'
  | 'spicy'
  | 'classic'
  | 'main'
  | 'snack';

export type MenuCategory = 'main' | 'snack' | 'vegetable' | 'sweet' | 'drink' | 'set';

export type Appetite = 'small' | 'medium' | 'large';

export type ArchetypeId =
  | 'meat_lover'
  | 'small_appetite'
  | 'big_eater'
  | 'vegetarian'
  | 'no_spicy'
  | 'seafood_allergy'
  | 'sweet_tooth'
  | 'budget_guardian'
  | 'anti_scramble'
  | 'explorer'
  | 'classic_fan'
  | 'latecomer';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  servings: number;
  satiety: number;
  tags: Tag[];
  stock: number;
  fryMinutes: number;
  canGift?: boolean;
  /** True if packaged as an individual portion (great for latecomers & anti-scramble) */
  isIndividual?: boolean;
  /** True if suitable as a vegetarian main/protein source */
  vegetarianMain?: boolean;
  iconType: string;
  description: string;
}

export interface Coworker {
  id: string;
  name: string;
  archetype: ArchetypeId;
  archetypeLabel: string;
  avatarVariant: number;
  appetite: Appetite;
  likes: Tag[];
  dislikes: Tag[];
  restrictions: Tag[];
  expectation: string;
  publicClue: string;
  hiddenClue: string;
  revealed: boolean;
  /** For grouped 30-person scenarios, represents how many people are in this group (default 1) */
  groupSize?: number;
  groupName?: string;
}

export interface OrderLine {
  itemId: string;
  quantity: number;
  gifted?: boolean;
}

export interface EventChoice {
  id: string;
  label: string;
  description: string;
  effectSummary: string;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  choices: EventChoice[];
}

export interface AppliedEventEffect {
  eventId: string;
  choiceId: string;
  choiceLabel: string;
  budgetDelta?: number;
  peopleDelta?: number;
  timeDeltaMinutes?: number;
  stockOverrides?: Record<string, number>;
  addedRestrictions?: { coworkerIds?: string[]; tag: Tag }[];
  reduceDrinkNeed?: boolean;
  requireHigherSatiety?: boolean;
  maxFryMinutes?: number;
  summaryText: string;
}

export interface Scenario {
  id: string;
  levelNumber: number; // 1-6 for fixed levels, 0 for random
  title: string;
  subtitle: string;
  contactName?: string;
  role: 'boss';
  people: number;
  budget: number;
  askLimit: number;
  timeLimitMinutes: number;
  customerNote: string;
  coworkers: Coworker[];
  stockOverrides?: Record<string, number>;
  eventPool: string[];
  seed: string;
  isGrouped?: boolean;
}

export interface AllocationItemEntry {
  itemId: string;
  itemName: string;
  portions: number;
  satiety: number;
  isMain: boolean;
  violatesRestriction: boolean;
}

export interface CoworkerResult {
  coworkerId: string;
  name: string;
  groupSize: number;
  archetypeLabel: string;
  satisfaction: number; // 0-100
  satietyReceived: number;
  satietyTargetMin: number;
  satietyTargetMax: number;
  hasMain: boolean;
  likedHit: boolean;
  dislikedHit: boolean;
  restrictionViolated: boolean;
  violatedTags: Tag[];
  fairnessOk: boolean;
  assignedItems: AllocationItemEntry[];
  reaction: string;
}

export interface ScoreBreakdown {
  total: number; // 0-1000
  stars: 0 | 1 | 2 | 3;
  endingText: string;
  averageSatisfaction: number; // 0-400
  minSatisfaction: number; // 0-200
  fairness: number; // 0-150
  budgetUse: number; // 0-100
  waste: number; // 0-80
  variety: number; // 0-70
  giftAdjustment: number; // bonus or penalty from gifting
  restrictionPenalty: number; // extra penalty if restrictions violated
  reasons: string[]; // 3 key reasons
  coworkerResults: CoworkerResult[];
  metrics: {
    customerTotal: number;
    giftCost: number;
    budgetRemaining: number;
    budgetRemainingRatio: number;
    totalServings: number;
    mainCoverageRatio: number;
    mainCount: number;
    peopleCount: number;
    avgSatiety: number;
    wasteUnits: number;
    uniqueItemCount: number;
    estimatedFryMinutes: number;
    overTime: boolean;
  };
}

export interface LevelProgress {
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
  completed: boolean;
}

export interface SavedProgress {
  levels: Record<string, LevelProgress>;
  randomBestScore: number;
  randomGamesPlayed: number;
  lastPlayedScenarioId?: string;
  allLevelsUnlocked?: boolean;
}
