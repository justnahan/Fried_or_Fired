import React, { useMemo, useState } from 'react';
import {
  FIXED_SCENARIOS,
  generateRandomScenario,
  pickScenarioEventId,
} from './data/scenarios';
import { GAME_EVENTS, resolveEventChoice } from './data/events';
import { MENU_BY_ID } from './data/menu';
import { evaluateOrder, getEffectiveScenarioState } from './engine/scoring';
import {
  isLevelUnlocked,
  loadProgress,
  saveScenarioResult,
} from './utils/storage';
import { generateRandomSeed } from './utils/rng';
import type {
  AppliedEventEffect,
  OrderLine,
  SavedProgress,
  Scenario,
  ScoreBreakdown,
} from './types/game';
import { HomeScreen } from './components/HomeScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { BriefingScreen } from './components/BriefingScreen';
import { OrderScreen } from './components/OrderScreen';
import { ResultScreen } from './components/ResultScreen';
import {
  CallModal,
  ConfirmModal,
  CoworkerDrawer,
  EventModal,
  GuideModal,
} from './components/Modals';

type Screen = 'home' | 'levels' | 'briefing' | 'order' | 'result';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [showGuide, setShowGuide] = useState(false);

  // Active game session state
  const [scenario, setScenario] = useState<Scenario>(FIXED_SCENARIOS[0]);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [orderLines, setOrderLines] = useState<OrderLine[]>([]);
  const [callsUsed, setCallsUsed] = useState(0);
  const [appliedEvent, setAppliedEvent] = useState<AppliedEventEffect | null>(null);
  const [eventTriggered, setEventTriggered] = useState(false);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);

  // In-game overlays
  const [showCoworkers, setShowCoworkers] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [finalResult, setFinalResult] = useState<ScoreBreakdown | null>(null);

  // Build scenario with current revealed flags
  const scenarioWithReveals: Scenario = useMemo(
    () => ({
      ...scenario,
      coworkers: scenario.coworkers.map((c) => ({
        ...c,
        revealed: c.revealed || revealedIds.has(c.id),
      })),
    }),
    [scenario, revealedIds]
  );

  const effectiveState = useMemo(
    () => getEffectiveScenarioState(scenarioWithReveals, callsUsed, appliedEvent),
    [scenarioWithReveals, callsUsed, appliedEvent]
  );

  const preview = useMemo(
    () =>
      evaluateOrder({
        scenario: scenarioWithReveals,
        orderLines,
        callsUsed,
        appliedEvent,
      }),
    [scenarioWithReveals, orderLines, callsUsed, appliedEvent]
  );

  const startScenario = (target: Scenario) => {
    setScenario(target);
    setRevealedIds(
      new Set(target.coworkers.filter((c) => c.revealed).map((c) => c.id))
    );
    setOrderLines([]);
    setCallsUsed(0);
    setAppliedEvent(null);
    setEventTriggered(false);
    setActiveEventId(null);
    setShowCoworkers(false);
    setShowCallModal(false);
    setShowConfirmModal(false);
    setFinalResult(null);
    setScreen('briefing');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleStartContinue = () => {
    // Pick the highest unlocked uncompleted level, or Level 1
    const nextUnfinished = FIXED_SCENARIOS.find(
      (s) =>
        isLevelUnlocked(s.levelNumber, progress) &&
        !progress.levels[s.id]?.completed
    );
    startScenario(nextUnfinished ?? FIXED_SCENARIOS[0]);
  };

  const handleStartRandom = (seed?: string) => {
    const finalSeed = seed ?? generateRandomSeed();
    startScenario(generateRandomScenario(finalSeed));
  };

  const handleChangeQuantity = (
    itemId: string,
    delta: number,
    gifted = false
  ) => {
    const maxStock = effectiveState.stockMap[itemId] ?? MENU_BY_ID[itemId]?.stock ?? 0;

    setOrderLines((prev) => {
      const paidQty = prev.find((l) => l.itemId === itemId && !l.gifted)?.quantity ?? 0;
      const giftQty = prev.find((l) => l.itemId === itemId && l.gifted)?.quantity ?? 0;
      const currentTargetQty = gifted ? giftQty : paidQty;
      const otherQty = gifted ? paidQty : giftQty;

      const nextQty = Math.max(0, Math.min(maxStock - otherQty, currentTargetQty + delta));
      if (nextQty === currentTargetQty) return prev;

      const filtered = prev.filter(
        (l) => !(l.itemId === itemId && Boolean(l.gifted) === gifted)
      );
      const updated =
        nextQty > 0 ? [...filtered, { itemId, quantity: nextQty, gifted }] : filtered;

      // Trigger deterministic mid-order event once after player picks 4+ items (skip tutorial level 1 unless needed? Wait: level 1 has light helpful events too!)
      const totalQty = updated.reduce((sum, l) => sum + l.quantity, 0);
      if (!eventTriggered && totalQty >= 4) {
        const eventId = pickScenarioEventId(scenario);
        if (eventId && GAME_EVENTS[eventId]) {
          setEventTriggered(true);
          setActiveEventId(eventId);
        }
      }

      return updated;
    });
  };

  const handleChooseEvent = (choiceId: string) => {
    if (!activeEventId) return;
    const effect = resolveEventChoice(
      activeEventId,
      choiceId,
      effectiveState.stockMap,
      effectiveState.coworkers.map((c) => c.id)
    );
    setAppliedEvent(effect);
    setActiveEventId(null);

    // Clamp existing order lines if stock was reduced by the event
    if (effect.stockOverrides) {
      setOrderLines((prev) => {
        const next: OrderLine[] = [];
        const usedByItem: Record<string, number> = {};
        for (const line of prev) {
          const cap =
            effect.stockOverrides?.[line.itemId] ??
            effectiveState.stockMap[line.itemId] ??
            99;
          const used = usedByItem[line.itemId] ?? 0;
          const allowed = Math.max(0, Math.min(line.quantity, cap - used));
          if (allowed > 0) {
            next.push({ ...line, quantity: allowed });
            usedByItem[line.itemId] = used + allowed;
          }
        }
        return next;
      });
    }
  };

  const handleAskRestrictions = () => {
    if (callsUsed >= scenario.askLimit) return;
    setCallsUsed((c) => c + 1);
    setRevealedIds((prev) => {
      const next = new Set(prev);
      const restrictedUnrevealed = effectiveState.coworkers.filter(
        (c) => !c.revealed && c.restrictions.length > 0
      );
      if (restrictedUnrevealed.length > 0) {
        for (const c of restrictedUnrevealed) next.add(c.id);
      } else {
        // Fallback: reveal up to 2 unrevealed coworkers so the call is always useful
        const others = effectiveState.coworkers
          .filter((c) => !c.revealed)
          .slice(0, 2);
        for (const c of others) next.add(c.id);
      }
      return next;
    });
    setShowCallModal(false);
    setShowCoworkers(true);
  };

  const handleAskCoworker = (coworkerId: string) => {
    if (callsUsed >= scenario.askLimit) return;
    setCallsUsed((c) => c + 1);
    setRevealedIds((prev) => new Set(prev).add(coworkerId));
    setShowCallModal(false);
    setShowCoworkers(true);
  };

  const handleConfirmOrder = () => {
    const result = evaluateOrder({
      scenario: scenarioWithReveals,
      orderLines,
      callsUsed,
      appliedEvent,
    });
    setFinalResult(result);
    const updatedProgress = saveScenarioResult(
      scenario.id,
      scenario.levelNumber === 0,
      result.total,
      result.stars
    );
    setProgress(updatedProgress);
    setShowConfirmModal(false);
    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const nextLevelScenario =
    scenario.levelNumber > 0
      ? FIXED_SCENARIOS.find((s) => s.levelNumber === scenario.levelNumber + 1)
      : undefined;

  return (
    <div className="app-shell">
      {screen === 'home' && (
        <HomeScreen
          progress={progress}
          onStartContinue={handleStartContinue}
          onOpenLevels={() => setScreen('levels')}
          onStartRandom={() => handleStartRandom()}
          onOpenGuide={() => setShowGuide(true)}
        />
      )}

      {screen === 'levels' && (
        <LevelSelectScreen
          progress={progress}
          onSelectScenario={startScenario}
          onStartRandomWithSeed={(seed) => handleStartRandom(seed)}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'briefing' && (
        <BriefingScreen
          scenario={scenarioWithReveals}
          onStartOrder={() => setScreen('order')}
          onBack={() => setScreen('levels')}
        />
      )}

      {screen === 'order' && (
        <OrderScreen
          scenario={scenarioWithReveals}
          effectiveBudget={effectiveState.budget}
          effectivePeople={effectiveState.people}
          effectiveTimeLimit={effectiveState.timeLimitMinutes}
          effectiveCoworkers={effectiveState.coworkers}
          stockMap={effectiveState.stockMap}
          orderLines={orderLines}
          callsUsed={callsUsed}
          appliedEvent={appliedEvent}
          preview={preview}
          onChangeQuantity={handleChangeQuantity}
          onOpenCallModal={() => setShowCallModal(true)}
          onOpenCoworkerDrawer={() => setShowCoworkers(true)}
          onRequestConfirm={() => setShowConfirmModal(true)}
          onBack={() => setScreen('briefing')}
        />
      )}

      {screen === 'result' && finalResult && (
        <ResultScreen
          scenario={scenario}
          result={finalResult}
          orderLines={orderLines}
          hasNextLevel={Boolean(nextLevelScenario)}
          onReplaySame={() => startScenario(scenario)}
          onNextLevel={() => {
            if (nextLevelScenario) startScenario(nextLevelScenario);
          }}
          onNewRandomSeed={() => handleStartRandom()}
          onBackToLevels={() => setScreen('levels')}
        />
      )}

      {/* Overlays & Modals */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {showCoworkers && (
        <CoworkerDrawer
          coworkers={effectiveState.coworkers}
          isGrouped={scenario.isGrouped}
          onClose={() => setShowCoworkers(false)}
        />
      )}

      {showCallModal && (
        <CallModal
          coworkers={effectiveState.coworkers}
          callsRemaining={Math.max(0, scenario.askLimit - callsUsed)}
          onAskRestrictions={handleAskRestrictions}
          onAskCoworker={handleAskCoworker}
          onClose={() => setShowCallModal(false)}
        />
      )}

      {activeEventId && GAME_EVENTS[activeEventId] && (
        <EventModal
          event={GAME_EVENTS[activeEventId]}
          onChoose={handleChooseEvent}
        />
      )}

      {showConfirmModal && (
        <ConfirmModal
          orderLines={orderLines}
          preview={preview}
          effectiveBudget={effectiveState.budget}
          effectiveTimeLimit={effectiveState.timeLimitMinutes}
          onCancel={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmOrder}
        />
      )}
    </div>
  );
};
