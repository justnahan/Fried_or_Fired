import { GAME_CONFIG } from '../data/config';
import { MENU_BY_ID } from '../data/menu';
import type {
  AllocationItemEntry,
  AppliedEventEffect,
  Coworker,
  CoworkerResult,
  MenuItem,
  OrderLine,
  Scenario,
  ScoreBreakdown,
  Tag,
} from '../types/game';

export interface EvaluationInput {
  scenario: Scenario;
  orderLines: OrderLine[];
  callsUsed: number;
  appliedEvent?: AppliedEventEffect | null;
}

interface PortionUnit {
  item: MenuItem;
  satiety: number;
  isMeatMain: boolean;
  isVegMain: boolean;
  isIndividual: boolean;
  gifted: boolean;
  assigned: boolean;
}

interface CoworkerBucket {
  coworker: Coworker;
  weight: number;
  targetMin: number;
  targetIdeal: number;
  targetMax: number;
  satietyReceived: number;
  mainCount: number;
  meatMainCount: number;
  individualCount: number;
  items: Map<string, AllocationItemEntry>;
  violatedTags: Set<Tag>;
}

/**
 * Computes effective scenario parameters after applying any event choice and phone calls.
 */
export function getEffectiveScenarioState(
  scenario: Scenario,
  callsUsed: number,
  appliedEvent?: AppliedEventEffect | null
): {
  people: number;
  budget: number;
  timeLimitMinutes: number;
  coworkers: Coworker[];
  stockMap: Record<string, number>;
  reduceDrinkNeed: boolean;
  requireHigherSatiety: boolean;
} {
  let people = scenario.people;
  let budget = scenario.budget;
  let timeLimitMinutes =
    scenario.timeLimitMinutes - callsUsed * GAME_CONFIG.callTimeCostMinutes;
  let reduceDrinkNeed = false;
  let requireHigherSatiety = false;

  // Clone coworkers so pure function never mutates input
  const coworkers: Coworker[] = scenario.coworkers.map((c) => ({
    ...c,
    likes: [...c.likes],
    dislikes: [...c.dislikes],
    restrictions: [...c.restrictions],
  }));

  // Build stock map
  const stockMap: Record<string, number> = {};
  for (const item of Object.values(MENU_BY_ID)) {
    stockMap[item.id] = scenario.stockOverrides?.[item.id] ?? item.stock;
  }

  if (appliedEvent) {
    if (appliedEvent.budgetDelta) budget += appliedEvent.budgetDelta;
    if (appliedEvent.timeDeltaMinutes) {
      timeLimitMinutes += appliedEvent.timeDeltaMinutes;
    }
    if (appliedEvent.reduceDrinkNeed) reduceDrinkNeed = true;
    if (appliedEvent.requireHigherSatiety) requireHigherSatiety = true;

    if (appliedEvent.peopleDelta && appliedEvent.peopleDelta > 0) {
      people += appliedEvent.peopleDelta;
      if (scenario.isGrouped && coworkers.length > 0) {
        // Add to first group for grouped scenarios
        coworkers[0] = {
          ...coworkers[0],
          groupSize: (coworkers[0].groupSize ?? 1) + appliedEvent.peopleDelta,
        };
      } else {
        for (let i = 0; i < appliedEvent.peopleDelta; i++) {
          coworkers.push({
            id: `event-extra-${i + 1}`,
            name: i === 0 ? '臨時同事阿翔' : '臨時同事小婷',
            archetype: 'classic_fan',
            archetypeLabel: '臨時加入',
            avatarVariant: 10,
            appetite: 'medium',
            likes: ['classic', 'main'],
            dislikes: [],
            restrictions: [],
            expectation: '臨時加入，希望至少有主食可以吃飽',
            publicClue: '臨時加入的同事',
            hiddenClue: '臨時加入，偏好經典主食',
            revealed: true,
            groupSize: 1,
          });
        }
      }
    }

    if (appliedEvent.addedRestrictions) {
      for (const rule of appliedEvent.addedRestrictions) {
        const targets = rule.coworkerIds
          ? coworkers.filter((c) => rule.coworkerIds!.includes(c.id))
          : coworkers.slice(0, 1);
        for (const t of targets) {
          if (!t.restrictions.includes(rule.tag)) {
            t.restrictions.push(rule.tag);
            t.revealed = true;
          }
        }
      }
    }

    if (appliedEvent.stockOverrides) {
      for (const [itemId, stock] of Object.entries(appliedEvent.stockOverrides)) {
        stockMap[itemId] = stock;
      }
    }
  }

  return {
    people,
    budget,
    timeLimitMinutes: Math.max(5, timeLimitMinutes),
    coworkers,
    stockMap,
    reduceDrinkNeed,
    requireHigherSatiety,
  };
}

function isEdibleFor(coworker: Coworker, item: MenuItem): boolean {
  return !coworker.restrictions.some((r) => item.tags.includes(r));
}

function isVegetarian(coworker: Coworker): boolean {
  return coworker.restrictions.includes('meat');
}

function countsAsMainFor(coworker: Coworker, unit: PortionUnit): boolean {
  if (isVegetarian(coworker)) {
    return unit.isVegMain;
  }
  return unit.isMeatMain;
}

function addUnitToBucket(
  bucket: CoworkerBucket,
  unit: PortionUnit,
  violatesRestriction: boolean
): void {
  unit.assigned = true;
  bucket.satietyReceived += unit.satiety;

  const isMain = countsAsMainFor(bucket.coworker, unit);
  if (isMain && !violatesRestriction) {
    bucket.mainCount += 1;
    if (unit.item.tags.includes('meat')) {
      bucket.meatMainCount += 1;
    }
  }
  if (unit.isIndividual && !violatesRestriction) {
    bucket.individualCount += 1;
  }

  if (violatesRestriction) {
    for (const r of bucket.coworker.restrictions) {
      if (unit.item.tags.includes(r)) {
        bucket.violatedTags.add(r);
      }
    }
  }

  const existing = bucket.items.get(unit.item.id);
  if (existing) {
    existing.portions += 1;
    existing.satiety += unit.satiety;
    existing.isMain = existing.isMain || isMain;
    existing.violatesRestriction =
      existing.violatesRestriction || violatesRestriction;
  } else {
    bucket.items.set(unit.item.id, {
      itemId: unit.item.id,
      itemName: unit.item.name,
      portions: 1,
      satiety: unit.satiety,
      isMain,
      violatesRestriction,
    });
  }
}

function buildCoworkerReaction(
  result: Omit<CoworkerResult, 'reaction'>,
  coworker: Coworker
): string {
  if (result.restrictionViolated) {
    const tagText = result.violatedTags
      .map((t) => GAME_CONFIG.tagLabels[t])
      .join('、');
    return `分到含有「${tagText}」的品項，完全沒辦法吃！`;
  }
  if (result.satietyReceived === 0) {
    return '打開袋子看了一圈，完全沒有我能吃的東西…';
  }
  if (!result.hasMain) {
    if (isVegetarian(coworker)) {
      return '只吃到零星配菜，缺少豆製品或杏鮑菇當主食。';
    }
    return '只吃到幾塊小點，沒有主食感覺還沒吃正餐。';
  }
  if (result.satietyReceived < result.satietyTargetMin) {
    return '東西不錯吃，但份量不太夠，下午還是會餓。';
  }
  if (result.satietyReceived > result.satietyTargetMax * 1.15) {
    return '份量有點太多，吃不完放著好浪費。';
  }
  if (!result.fairnessOk) {
    if (coworker.archetype === 'latecomer') {
      return '開完會出來大份的都被夾光了，要是有獨立一份就好。';
    }
    return '熱門品項份量太少，大家客氣讓來讓去有點尷尬。';
  }
  if (result.satisfaction >= 88) {
    return '主食跟配菜都剛剛好，老闆很懂配！';
  }
  if (result.likedHit) {
    return '有吃到喜歡的品項，整體很滿意！';
  }
  return '有吃飽也算平均，下次有更對胃口的會更讚。';
}

/**
 * Pure, deterministic evaluation function for the Boss Mode order.
 * Same inputs always return identical ScoreBreakdown.
 */
export function evaluateOrder(input: EvaluationInput): ScoreBreakdown {
  const effective = getEffectiveScenarioState(
    input.scenario,
    input.callsUsed,
    input.appliedEvent
  );

  // 1. Compute order totals, fry time, and expand into portion units
  let customerTotal = 0;
  let giftCost = 0;
  let totalFryWork = 0;
  let totalServings = 0;
  let totalMainUnits = 0;
  let totalIndividualUnits = 0;

  const activeItemIds = new Set<string>();
  const itemQuantityMap = new Map<string, number>();
  const units: PortionUnit[] = [];

  for (const line of input.orderLines) {
    if (line.quantity <= 0) continue;
    const item = MENU_BY_ID[line.itemId];
    if (!item) continue;

    activeItemIds.add(item.id);
    itemQuantityMap.set(item.id, (itemQuantityMap.get(item.id) ?? 0) + line.quantity);

    if (line.gifted) {
      giftCost += Math.round(item.price * GAME_CONFIG.gift.costMultiplier) * line.quantity;
    } else {
      customerTotal += item.price * line.quantity;
    }

    totalFryWork += item.fryMinutes * line.quantity;
    const lineServings = item.servings * line.quantity;
    totalServings += lineServings;

    const isMeatMain = item.tags.includes('main');
    const isVegMain = Boolean(item.vegetarianMain);
    const isIndividual = Boolean(item.isIndividual);
    const satietyPerServing = item.satiety / item.servings;

    if (isMeatMain) totalMainUnits += lineServings;
    if (isIndividual) totalIndividualUnits += lineServings;

    for (let i = 0; i < lineServings; i++) {
      units.push({
        item,
        satiety: satietyPerServing,
        isMeatMain,
        isVegMain,
        isIndividual,
        gifted: Boolean(line.gifted),
        assigned: false,
      });
    }
  }

  const estimatedFryMinutes = Math.ceil(totalFryWork / 3);
  const overTime = estimatedFryMinutes > effective.timeLimitMinutes;

  // 2. Initialize coworker buckets
  const satietyBoost = effective.requireHigherSatiety ? 1.1 : 1.0;
  const buckets: CoworkerBucket[] = effective.coworkers.map((c) => {
    const weight = c.groupSize ?? 1;
    const band = GAME_CONFIG.appetiteBands[c.appetite];
    return {
      coworker: c,
      weight,
      targetMin: band.min * weight * satietyBoost,
      targetIdeal: band.ideal * weight * satietyBoost,
      targetMax: band.max * weight * satietyBoost,
      satietyReceived: 0,
      mainCount: 0,
      meatMainCount: 0,
      individualCount: 0,
      items: new Map(),
      violatedTags: new Set(),
    };
  });

  // 3. Pass 1: Assign main dishes (veg mains to vegetarians first, then individual mains, then shared mains)
  const vegBuckets = buckets.filter((b) => isVegetarian(b.coworker));
  for (const unit of units) {
    if (unit.assigned || !unit.isVegMain) continue;
    const candidate = vegBuckets
      .filter((b) => b.mainCount < b.weight && isEdibleFor(b.coworker, unit.item))
      .sort((a, b) => a.mainCount / a.weight - b.mainCount / b.weight)[0];
    if (candidate) {
      addUnitToBucket(candidate, unit, false);
    }
  }

  // Assign meat/seafood mains to non-vegetarians needing mains
  // Prioritize individual mains first, and match heavy mains to large appetites & light mains to small appetites
  const mainUnitsSorted = units
    .filter((u) => !u.assigned && u.isMeatMain)
    .sort((a, b) => {
      if (Number(b.isIndividual) !== Number(a.isIndividual)) {
        return Number(b.isIndividual) - Number(a.isIndividual);
      }
      return b.satiety - a.satiety;
    });

  for (const unit of mainUnitsSorted) {
    const isHeavyMain = unit.satiety >= 30;
    const candidates = buckets
      .filter(
        (b) =>
          !isVegetarian(b.coworker) &&
          b.mainCount < b.weight &&
          isEdibleFor(b.coworker, unit.item)
      )
      .sort((a, b) => {
        // Match appetite to main weight: heavy mains -> large first, small last; light mains -> small first
        const appetiteRank = (app: 'small' | 'medium' | 'large') =>
          isHeavyMain
            ? app === 'large'
              ? 3
              : app === 'medium'
                ? 2
                : 1
            : app === 'small'
              ? 3
              : app === 'medium'
                ? 2
                : 1;
        const aApp = appetiteRank(a.coworker.appetite);
        const bApp = appetiteRank(b.coworker.appetite);
        if (aApp !== bApp) return bApp - aApp;

        // Priority: needs individual portion (latecomer/anti-scramble) when unit is individual
        if (unit.isIndividual) {
          const aNeedInd =
            (a.coworker.archetype === 'latecomer' ||
              a.coworker.archetype === 'anti_scramble') &&
            a.individualCount < a.weight
              ? 1
              : 0;
          const bNeedInd =
            (b.coworker.archetype === 'latecomer' ||
              b.coworker.archetype === 'anti_scramble') &&
            b.individualCount < b.weight
              ? 1
              : 0;
          if (aNeedInd !== bNeedInd) return bNeedInd - aNeedInd;
        }
        // Priority: likes this item's tags
        const aLike = a.coworker.likes.some((t) => unit.item.tags.includes(t)) ? 1 : 0;
        const bLike = b.coworker.likes.some((t) => unit.item.tags.includes(t)) ? 1 : 0;
        if (aLike !== bLike) return bLike - aLike;

        // Priority: fewest mains per weight
        return a.mainCount / a.weight - b.mainCount / b.weight;
      });

    if (candidates.length > 0) {
      addUnitToBucket(candidates[0], unit, false);
    }
  }

  // 3b. Pass 1b: If any restricted coworker still lacks a main and only restricted mains remain,
  // assign those leftover mains to them and flag the restriction violation explicitly.
  const leftoverMains = units.filter((u) => !u.assigned && (u.isMeatMain || u.isVegMain));
  for (const unit of leftoverMains) {
    const missingMainRestricted = buckets
      .filter(
        (b) =>
          b.coworker.restrictions.length > 0 &&
          b.mainCount < b.weight &&
          !isEdibleFor(b.coworker, unit.item) &&
          b.violatedTags.size === 0
      )
      .sort((a, b) => a.mainCount / a.weight - b.mainCount / b.weight);

    if (missingMainRestricted.length > 0) {
      addUnitToBucket(missingMainRestricted[0], unit, true);
    }
  }

  // 4. Pass 2: Distribute remaining edible portions
  // Sweet & drink specialties prioritize sweet_tooth / lovers FIRST so they never miss out on grass jelly / tea
  const remainingUnits = units
    .filter((u) => !u.assigned)
    .sort((a, b) => {
      const aSpec = a.item.tags.includes('sweet') || a.item.tags.includes('drink') ? 1 : 0;
      const bSpec = b.item.tags.includes('sweet') || b.item.tags.includes('drink') ? 1 : 0;
      return bSpec - aSpec;
    });

  for (const unit of remainingUnits) {
    const isSweetOrDrink =
      unit.item.tags.includes('sweet') || unit.item.tags.includes('drink');

    const candidates = buckets
      .filter(
        (b) =>
          isEdibleFor(b.coworker, unit.item) &&
          b.satietyReceived < b.targetMax
      )
      .sort((a, b) => {
        const aLike = a.coworker.likes.some((t) => {
          if (effective.reduceDrinkNeed && t === 'drink') return false;
          return unit.item.tags.includes(t);
        })
          ? 1
          : 0;
        const bLike = b.coworker.likes.some((t) => {
          if (effective.reduceDrinkNeed && t === 'drink') return false;
          return unit.item.tags.includes(t);
        })
          ? 1
          : 0;

        // For sweet/drink items, sweet_tooth gets top priority, then anyone else who likes sweet/drink!
        if (isSweetOrDrink) {
          const aSweet = a.coworker.archetype === 'sweet_tooth' ? 1 : 0;
          const bSweet = b.coworker.archetype === 'sweet_tooth' ? 1 : 0;
          if (aSweet !== bSweet) return bSweet - aSweet;
          if (aLike !== bLike) return bLike - aLike;
        }

        // Otherwise if someone still hasn't hit minimum satiety, prioritize feeding them
        const aUnderMin = a.satietyReceived < a.targetMin ? 1 : 0;
        const bUnderMin = b.satietyReceived < b.targetMin ? 1 : 0;
        if (aUnderMin !== bUnderMin) return bUnderMin - aUnderMin;

        if (aLike !== bLike) return bLike - aLike;

        // Otherwise lowest fill ratio relative to ideal
        return (
          a.satietyReceived / a.targetIdeal - b.satietyReceived / b.targetIdeal
        );
      });

    if (candidates.length > 0) {
      addUnitToBucket(candidates[0], unit, false);
    }
  }

  // 5. Pass 3: Check unassigned units -> if restricted coworkers are hungry and only restricted food remains, assign with violation!
  let wasteUnits = 0;
  const stillUnassigned = units.filter((u) => !u.assigned);

  for (const unit of stillUnassigned) {
    // First check if any restricted coworker has very low food and has no edible alternative
    const hungryRestricted = buckets
      .filter(
        (b) =>
          b.coworker.restrictions.length > 0 &&
          !isEdibleFor(b.coworker, unit.item) &&
          (b.satietyReceived < b.targetMin * 0.65 || b.mainCount < b.weight)
      )
      .sort((a, b) => a.satietyReceived / a.targetMin - b.satietyReceived / b.targetMin);

    if (hungryRestricted.length > 0) {
      addUnitToBucket(hungryRestricted[0], unit, true);
      continue;
    }

    // Otherwise check if any edible coworker can still take a bit more (up to 1.15x max)
    const edibleOverflow = buckets
      .filter(
        (b) =>
          isEdibleFor(b.coworker, unit.item) &&
          b.satietyReceived < b.targetMax * 1.15
      )
      .sort((a, b) => a.satietyReceived / a.targetMax - b.satietyReceived / b.targetMax);

    if (edibleOverflow.length > 0) {
      addUnitToBucket(edibleOverflow[0], unit, false);
    } else {
      // Excess food becomes waste
      wasteUnits += 1;
    }
  }

  // Also count per-coworker over-stuffing (> 1.15x targetMax) into wasteUnits so reactions and Waste score stay 100% consistent!
  for (const b of buckets) {
    if (b.satietyReceived > b.targetMax * 1.15) {
      const excessSatiety = b.satietyReceived - b.targetMax * 1.15;
      wasteUnits += Math.max(1, Math.round(excessSatiety / 14));
    }
  }

  // 6. Compute global order metrics
  const budgetRemaining = effective.budget - customerTotal;
  const budgetRemainingRatio =
    effective.budget > 0 ? budgetRemaining / effective.budget : 0;
  const uniqueItemCount = activeItemIds.size;

  // Count how many shared popular items have genuinely scarce servings (fewer than 25% of people)
  let scarceSharedItemCount = 0;
  for (const [itemId, qty] of itemQuantityMap.entries()) {
    const item = MENU_BY_ID[itemId];
    if (!item) continue;
    const itemServings = item.servings * qty;
    const isPopularShared = !item.isIndividual && (item.tags.includes('main') || item.tags.includes('classic'));
    if (isPopularShared && qty === 1 && itemServings < Math.ceil(effective.people * 0.25)) {
      scarceSharedItemCount += 1;
    }
  }

  const vegPeopleCount = buckets
    .filter((b) => isVegetarian(b.coworker))
    .reduce((acc, b) => acc + b.weight, 0);
  const vegMainUnits = units.filter((u) => u.isVegMain).length;
  const effectiveMainCoverageCount =
    Math.min(effective.people - vegPeopleCount, totalMainUnits) +
    Math.min(vegPeopleCount, vegMainUnits);
  const mainCoverageRatio =
    effective.people > 0
      ? Math.min(1, effectiveMainCoverageCount / effective.people)
      : 0;

  // 7. Compute per-coworker satisfaction (0-100)
  const w = GAME_CONFIG.individualWeights;
  const coworkerResults: CoworkerResult[] = [];
  let violatedPeopleTotal = 0;

  for (const b of buckets) {
    const c = b.coworker;
    const assignedList = Array.from(b.items.values());
    const restrictionViolated = b.violatedTags.size > 0;
    if (restrictionViolated) {
      violatedPeopleTotal += b.weight;
    }

    // 7a. Satiety score (0-35): peak near targetIdeal, tapering gently toward min/max edges
    let satietyScore = 0;
    if (b.satietyReceived >= b.targetMin && b.satietyReceived <= b.targetMax) {
      const distFromIdeal = Math.abs(b.satietyReceived - b.targetIdeal);
      const halfSpan = Math.max(1, (b.targetMax - b.targetMin) / 2);
      const closeness = Math.max(0, 1 - distFromIdeal / halfSpan);
      // ~31 at exact min/max edges, up to 35 near targetIdeal
      satietyScore = w.satiety * (0.88 + 0.12 * closeness);
    } else if (b.satietyReceived < b.targetMin) {
      satietyScore = w.satiety * 0.88 * Math.max(0, b.satietyReceived / b.targetMin);
    } else {
      // Overeating penalty, harsher for small appetite
      const overRatio = (b.satietyReceived - b.targetMax) / b.targetMax;
      const penaltyFactor = c.appetite === 'small' ? 1.5 : 0.9;
      satietyScore = w.satiety * Math.max(0.2, 0.88 - overRatio * penaltyFactor);
    }

    // 7b. Main dish score (0-20)
    const mainRatio = Math.min(1, b.mainCount / b.weight);
    let mainScore = w.mainDish * mainRatio;
    if (c.archetype === 'meat_lover' && b.meatMainCount < b.weight) {
      mainScore = Math.min(mainScore, w.mainDish * 0.6);
    }

    // 7c. Liked item score (0-20): for groups (weight > 1), scale by liked portions per person
    const effectiveLikes = effective.reduceDrinkNeed
      ? c.likes.filter((t) => t !== 'drink')
      : c.likes;
    const likedPortions = assignedList.reduce((sum, entry) => {
      if (entry.violatesRestriction) return sum;
      const item = MENU_BY_ID[entry.itemId];
      return item && effectiveLikes.some((t) => item.tags.includes(t))
        ? sum + entry.portions
        : sum;
    }, 0);
    const likedHit = likedPortions > 0;
    const neededLiked = Math.max(1, Math.ceil(b.weight * 0.5));
    let likedScore =
      likedPortions > 0
        ? w.liked * (0.55 + 0.45 * Math.min(1, likedPortions / neededLiked))
        : b.satietyReceived > 0
          ? w.liked * 0.3
          : 0;
    if (c.archetype === 'explorer') {
      if (uniqueItemCount >= 5) likedScore = w.liked;
      else if (uniqueItemCount >= 3) likedScore = w.liked * 0.72;
      else likedScore = w.liked * 0.3;
    }

    // 7d. Avoid disliked score (0-10)
    const dislikedHit = assignedList.some((entry) => {
      const item = MENU_BY_ID[entry.itemId];
      return item && c.dislikes.some((t) => item.tags.includes(t));
    });
    let avoidDislikedScore = dislikedHit ? 0 : w.avoidDisliked;
    if (c.archetype === 'budget_guardian') {
      if (budgetRemainingRatio > 0.2 || wasteUnits >= 4) {
        avoidDislikedScore = w.avoidDisliked * 0.35;
      } else if (budgetRemainingRatio <= 0.1 && wasteUnits <= 1) {
        avoidDislikedScore = w.avoidDisliked;
      }
    }

    // 7e. Fairness / no scramble score (0-15)
    let fairnessScore: number = w.fairness;
    let fairnessOk = true;
    if (c.archetype === 'latecomer' && b.individualCount < b.weight) {
      fairnessScore -= 9;
      fairnessOk = false;
    }
    if (c.archetype === 'anti_scramble') {
      if (scarceSharedItemCount >= 2 || totalIndividualUnits < Math.ceil(effective.people * 0.4)) {
        fairnessScore -= 8;
        fairnessOk = false;
      }
    }
    if (mainCoverageRatio < 0.7 && b.mainCount === 0) {
      fairnessScore = Math.min(fairnessScore, 6);
      fairnessOk = false;
    }
    fairnessScore = Math.max(0, fairnessScore);

    let rawSatisfaction =
      satietyScore + mainScore + likedScore + avoidDislikedScore + fairnessScore;

    if (restrictionViolated) {
      rawSatisfaction = Math.min(rawSatisfaction, GAME_CONFIG.restrictionViolationCap);
    }

    const satisfaction = Math.round(Math.max(0, Math.min(100, rawSatisfaction)));
    const partialResult = {
      coworkerId: c.id,
      name: c.name,
      groupSize: b.weight,
      archetypeLabel: c.archetypeLabel,
      satisfaction,
      satietyReceived: Math.round(b.satietyReceived),
      satietyTargetMin: Math.round(b.targetMin),
      satietyTargetMax: Math.round(b.targetMax),
      hasMain: b.mainCount >= b.weight,
      likedHit,
      dislikedHit,
      restrictionViolated,
      violatedTags: Array.from(b.violatedTags),
      fairnessOk,
      assignedItems: assignedList,
    };

    coworkerResults.push({
      ...partialResult,
      reaction: buildCoworkerReaction(partialResult, c),
    });
  }

  // 8. Total Score breakdown (0-1000)
  const totalWeight = coworkerResults.reduce((acc, r) => acc + r.groupSize, 0) || 1;
  const weightedAvgSat =
    coworkerResults.reduce((acc, r) => acc + r.satisfaction * r.groupSize, 0) /
    totalWeight;
  const minSat =
    coworkerResults.length > 0
      ? Math.min(...coworkerResults.map((r) => r.satisfaction))
      : 0;

  const averageSatisfactionPts = Math.round(
    (weightedAvgSat / 100) * GAME_CONFIG.totalWeights.averageSatisfaction
  );
  const minSatisfactionPts = Math.round(
    (minSat / 100) * GAME_CONFIG.totalWeights.minSatisfaction
  );

  // Fairness (0-150): 90 pts from main coverage + 60 pts from shareability & non-scramble
  const mainFairnessPts = 90 * mainCoverageRatio;
  const individualRatio = Math.min(1, totalIndividualUnits / Math.max(1, effective.people * 0.6));
  const scramblePenalty = Math.min(24, scarceSharedItemCount * 6);
  const shareFairnessPts = Math.max(0, 60 * (0.5 + 0.5 * individualRatio) - scramblePenalty);
  const fairnessPts = Math.round(
    Math.min(GAME_CONFIG.totalWeights.fairness, mainFairnessPts + shareFairnessPts)
  );

  // Budget Use (0-100): smooth curve — 0~6% remaining = 100, tapers smoothly to 80 at 15%, 60 at 25%, drops faster above 25%
  let budgetUsePts = 0;
  if (budgetRemaining < 0) {
    budgetUsePts = 0;
  } else if (budgetRemainingRatio <= 0.06) {
    budgetUsePts = 100;
  } else if (budgetRemainingRatio <= 0.15) {
    budgetUsePts = Math.round(100 - ((budgetRemainingRatio - 0.06) / 0.09) * 20);
  } else if (budgetRemainingRatio <= 0.25) {
    budgetUsePts = Math.round(80 - ((budgetRemainingRatio - 0.15) / 0.1) * 20);
  } else {
    budgetUsePts = Math.max(0, Math.round(60 - (budgetRemainingRatio - 0.25) * 180));
  }

  // Waste Control (0-80)
  const wasteRatio = wasteUnits / Math.max(1, effective.people);
  const wastePts = Math.round(
    Math.max(0, GAME_CONFIG.totalWeights.waste * (1 - wasteRatio * 0.9))
  );

  // Variety (0-70)
  let varietyPts = 0;
  if (uniqueItemCount >= 5) varietyPts = 70;
  else if (uniqueItemCount === 4) varietyPts = 62;
  else if (uniqueItemCount === 3) varietyPts = 48;
  else if (uniqueItemCount === 2) varietyPts = 32;
  else if (uniqueItemCount === 1) varietyPts = 14;

  // Gift adjustment (goodwill vs profit)
  let giftAdjustment = 0;
  if (giftCost > 0 && effective.budget > 0) {
    const giftRatio = giftCost / effective.budget;
    if (giftRatio <= GAME_CONFIG.gift.goodwillMaxRatio) {
      giftAdjustment = GAME_CONFIG.gift.goodwillBonus;
    } else if (giftRatio <= GAME_CONFIG.gift.excessiveRatio) {
      giftAdjustment = 4;
    } else {
      const excess = giftRatio - GAME_CONFIG.gift.excessiveRatio;
      giftAdjustment = -Math.min(
        GAME_CONFIG.gift.maxProfitPenalty,
        Math.round(excess * 300)
      );
    }
  }

  // Restriction violation extra penalty
  const restrictionPenalty =
    violatedPeopleTotal * GAME_CONFIG.restrictionViolationTotalPenalty;

  // Overtime penalty (soft)
  const overtimeMinutes = Math.max(0, estimatedFryMinutes - effective.timeLimitMinutes);
  const overtimePenalty = Math.min(
    GAME_CONFIG.maxOvertimePenalty,
    overtimeMinutes * GAME_CONFIG.overtimePenaltyPerMinute
  );

  const rawTotal =
    averageSatisfactionPts +
    minSatisfactionPts +
    fairnessPts +
    budgetUsePts +
    wastePts +
    varietyPts +
    giftAdjustment -
    restrictionPenalty -
    overtimePenalty;

  const total = Math.max(0, Math.min(1000, Math.round(rawTotal)));

  // Star & ending text
  const starEntry =
    GAME_CONFIG.starThresholds.find((t) => total >= t.minScore) ??
    GAME_CONFIG.starThresholds[GAME_CONFIG.starThresholds.length - 1];

  // 9. Generate 3 explainable key reasons
  const reasons = buildKeyReasons({
    effective,
    coworkerResults,
    mainCoverageRatio,
    effectiveMainCoverageCount,
    budgetRemainingRatio,
    wasteUnits,
    uniqueItemCount,
    scarceSharedItemCount,
    giftCost,
    giftAdjustment,
    overTime,
    overtimeMinutes,
    total,
  });

  const avgSatiety = Math.round(
    coworkerResults.reduce((acc, r) => acc + r.satietyReceived, 0) / totalWeight
  );

  return {
    total,
    stars: starEntry.stars,
    endingText: starEntry.text,
    averageSatisfaction: averageSatisfactionPts,
    minSatisfaction: minSatisfactionPts,
    fairness: fairnessPts,
    budgetUse: budgetUsePts,
    waste: wastePts,
    variety: varietyPts,
    giftAdjustment,
    restrictionPenalty,
    reasons,
    coworkerResults,
    metrics: {
      customerTotal,
      giftCost,
      budgetRemaining,
      budgetRemainingRatio,
      totalServings,
      mainCoverageRatio,
      mainCount: effectiveMainCoverageCount,
      peopleCount: effective.people,
      avgSatiety,
      wasteUnits,
      uniqueItemCount,
      estimatedFryMinutes,
      overTime,
    },
  };
}

function buildKeyReasons(ctx: {
  effective: ReturnType<typeof getEffectiveScenarioState>;
  coworkerResults: CoworkerResult[];
  mainCoverageRatio: number;
  effectiveMainCoverageCount: number;
  budgetRemainingRatio: number;
  wasteUnits: number;
  uniqueItemCount: number;
  scarceSharedItemCount: number;
  giftCost: number;
  giftAdjustment: number;
  overTime: boolean;
  overtimeMinutes: number;
  total: number;
}): string[] {
  const reasons: string[] = [];

  // 1. Restriction violations (highest priority)
  const violated = ctx.coworkerResults.filter((r) => r.restrictionViolated);
  if (violated.length > 0) {
    const first = violated[0];
    const tags = first.violatedTags.map((t) => GAME_CONFIG.tagLabels[t]).join('、');
    reasons.push(
      `飲食禁忌被觸犯：${first.name}（${first.archetypeLabel}）分到含「${tags}」品項，大幅扣分。`
    );
  }

  // 2. Main dish shortage
  const missingMainPeople = ctx.effective.people - ctx.effectiveMainCoverageCount;
  if (missingMainPeople > 0) {
    reasons.push(
      `${ctx.effective.people} 人只有 ${ctx.effectiveMainCoverageCount} 份對應主食，有 ${missingMainPeople} 人沒拿到主食。`
    );
  }

  // 3. Budget remaining too high
  if (ctx.budgetRemainingRatio > 0.2) {
    const pct = Math.round(ctx.budgetRemainingRatio * 100);
    reasons.push(`預算還剩 ${pct}% 沒花完，客人付了錢但大家吃得不夠過癮。`);
  }

  // 4. Vegetarian / hungry coworker highlight
  const hungryCoworker = ctx.coworkerResults.find(
    (r) => !r.restrictionViolated && r.satietyReceived < r.satietyTargetMin * 0.8
  );
  if (hungryCoworker && reasons.length < 3) {
    reasons.push(
      `${hungryCoworker.name}（${hungryCoworker.archetypeLabel}）飽足度不足，份量分配偏少。`
    );
  }

  // 5. Scramble / fairness issue
  if (ctx.scarceSharedItemCount >= 2 && reasons.length < 3) {
    reasons.push(
      `種類雖多，但有 ${ctx.scarceSharedItemCount} 種熱門品項只點 1 份，大家不好分食。`
    );
  }

  // 6. Waste issue
  if (ctx.wasteUnits >= 3 && reasons.length < 3) {
    reasons.push(`超出大家食量上限共 ${ctx.wasteUnits} 份，造成不少食物浪費。`);
  }

  // 7. Excessive gift cost
  if (ctx.giftAdjustment < 0 && reasons.length < 3) {
    reasons.push(`招待品成本（$${ctx.giftCost}）過高，吃掉了老闆太多利潤。`);
  }

  // 8. Overtime
  if (ctx.overTime && reasons.length < 3) {
    reasons.push(`預估炸製時間超出取餐期限 ${ctx.overtimeMinutes} 分鐘，出餐太趕。`);
  }

  // 9. Low variety
  if (ctx.uniqueItemCount <= 2 && reasons.length < 3) {
    reasons.push(`品項只有 ${ctx.uniqueItemCount} 種，口味太單調。`);
  }

  // Fill with positive highlights so there are always 3 clear reasons
  if (reasons.length < 3 && ctx.mainCoverageRatio >= 1) {
    reasons.push(`全員 ${ctx.effective.people} 人都有拿到對應主食，基本盤很穩。`);
  }
  if (reasons.length < 3 && ctx.budgetRemainingRatio <= 0.1 && ctx.budgetRemainingRatio >= 0) {
    const pct = Math.round(ctx.budgetRemainingRatio * 100);
    reasons.push(`預算運用精準（僅剩 ${pct}%），把客人的錢花在刀口上。`);
  }
  if (reasons.length < 3 && ctx.giftAdjustment > 0) {
    reasons.push(`適量招待小點（成本 $${ctx.giftCost}），贏得客人好感又不傷本。`);
  }
  if (reasons.length < 3 && ctx.uniqueItemCount >= 4) {
    reasons.push(`搭配 ${ctx.uniqueItemCount} 種不同品項，兼顧經典與多樣性。`);
  }
  if (reasons.length < 3 && ctx.wasteUnits === 0) {
    reasons.push('份量拿捏剛好，幾乎零浪費！');
  }

  return reasons.slice(0, 3);
}
