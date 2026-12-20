import React, { useState } from 'react';
import { FIXED_SCENARIOS } from '../data/scenarios';
import type { SavedProgress, Scenario } from '../types/game';
import { isLevelUnlocked } from '../utils/storage';
import { generateRandomSeed } from '../utils/rng';
import { StarIcon } from './Icons';

interface LevelSelectScreenProps {
  progress: SavedProgress;
  onSelectScenario: (scenario: Scenario) => void;
  onStartRandomWithSeed: (seed: string) => void;
  onUnlockAll: () => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  progress,
  onSelectScenario,
  onStartRandomWithSeed,
  onUnlockAll,
  onBack,
}) => {
  const [seedInput, setSeedInput] = useState(() => generateRandomSeed());
  const allUnlocked = FIXED_SCENARIOS.every((s) =>
    isLevelUnlocked(s.levelNumber, progress)
  );

  return (
    <>
      <header className="top-bar">
        <button type="button" className="nav-btn" onClick={onBack} aria-label="返回首頁">
          ← 返回
        </button>
        <h1 className="top-bar-title">選擇關卡（6 關）</h1>
        {!allUnlocked ? (
          <button
            type="button"
            className="nav-btn"
            style={{ fontSize: '0.76rem', color: 'var(--brand)' }}
            onClick={onUnlockAll}
          >
            全部解鎖
          </button>
        ) : (
          <div style={{ width: 56 }} aria-hidden="true" />
        )}
      </header>

      <main className="screen-body">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {FIXED_SCENARIOS.map((scenario) => {
            const unlocked = isLevelUnlocked(scenario.levelNumber, progress);
            const record = progress.levels[scenario.id];
            const stars = record?.stars ?? 0;

            return (
              <button
                key={scenario.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectScenario(scenario)}
                className="card"
                style={{
                  textAlign: 'left',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  minHeight: 74,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`tag ${unlocked ? 'tag-red' : 'tag-muted'}`}>
                      第 {scenario.levelNumber} 關
                    </span>
                    <span style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                      {scenario.title}
                    </span>
                  </div>
                  {unlocked ? (
                    <div style={{ display: 'inline-flex', gap: 2 }} aria-label={`獲得 ${stars} 顆星`}>
                      {[1, 2, 3].map((n) => (
                        <StarIcon key={n} filled={stars >= n} size={17} />
                      ))}
                    </div>
                  ) : (
                    <span className="tag tag-muted">未解鎖</span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <span>{scenario.subtitle}</span>
                  {record && (
                    <span className="num" style={{ fontWeight: 700, color: 'var(--basil)' }}>
                      {record.bestScore} 分
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <section
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginTop: 4,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800 }}>
                隨機挑戰
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                同一個種子碼會開出完全一樣的單，適合重打或找朋友比
              </p>
            </div>
            {progress.randomBestScore > 0 && (
              <span className="tag tag-green num">{progress.randomBestScore} 分</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              aria-label="隨機挑戰種子碼"
              placeholder="輸入種子碼"
              style={{
                flex: 1,
                minHeight: 44,
                padding: '0 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg)',
                fontSize: '0.9rem',
                fontWeight: 700,
              }}
            />
            <button
              type="button"
              className="nav-btn"
              style={{ borderRadius: 10 }}
              onClick={() => setSeedInput(generateRandomSeed())}
            >
              換一組
            </button>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              onStartRandomWithSeed(seedInput.trim() || generateRandomSeed())
            }
          >
            用這組種子碼開單
          </button>
        </section>
      </main>
    </>
  );
};
