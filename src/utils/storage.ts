import type { SavedProgress } from '../types/game';

const STORAGE_KEY = 'fried_or_fired_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  levels: {},
  randomBestScore: 0,
  randomGamesPlayed: 0,
};

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, levels: {} };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      levels: parsed.levels ?? {},
      randomBestScore: parsed.randomBestScore ?? 0,
      randomGamesPlayed: parsed.randomGamesPlayed ?? 0,
      lastPlayedScenarioId: parsed.lastPlayedScenarioId,
      allLevelsUnlocked: Boolean(parsed.allLevelsUnlocked),
    };
  } catch {
    return { ...DEFAULT_PROGRESS, levels: {} };
  }
}

export function saveScenarioResult(
  scenarioId: string,
  isRandom: boolean,
  score: number,
  stars: 0 | 1 | 2 | 3
): SavedProgress {
  const current = loadProgress();
  if (isRandom) {
    current.randomGamesPlayed += 1;
    current.randomBestScore = Math.max(current.randomBestScore, score);
  } else {
    const prev = current.levels[scenarioId];
    current.levels[scenarioId] = {
      stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      completed: true,
    };
  }
  current.lastPlayedScenarioId = scenarioId;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
  return current;
}

export function unlockAllLevels(): SavedProgress {
  const current = loadProgress();
  current.allLevelsUnlocked = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
  return current;
}

export function isLevelUnlocked(levelNumber: number, progress: SavedProgress): boolean {
  if (levelNumber <= 1 || progress.allLevelsUnlocked) return true;
  const prevId = `level-${levelNumber - 1}`;
  return Boolean(progress.levels[prevId]?.completed);
}
