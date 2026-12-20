import React from 'react';
import type { SavedProgress } from '../types/game';
import { FIXED_SCENARIOS } from '../data/scenarios';
import { StallHeroBanner, StarIcon } from './Icons';

interface HomeScreenProps {
  progress: SavedProgress;
  onStartContinue: () => void;
  onOpenLevels: () => void;
  onStartRandom: () => void;
  onOpenGuide: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  onStartContinue,
  onOpenLevels,
  onStartRandom,
  onOpenGuide,
}) => {
  const totalStars = FIXED_SCENARIOS.reduce(
    (sum, s) => sum + (progress.levels[s.id]?.stars ?? 0),
    0
  );
  const maxStars = FIXED_SCENARIOS.length * 3;
  const bestOverall = Math.max(
    progress.randomBestScore,
    ...Object.values(progress.levels).map((l) => l.bestScore),
    0
  );
  const hasProgress = Object.keys(progress.levels).length > 0;

  return (
    <main className="screen-body" style={{ justifyContent: 'space-between', paddingTop: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <section className="card" style={{ padding: '20px 16px', textAlign: 'center' }}>
          <div style={{ marginBottom: 12 }}>
            <StallHeroBanner />
          </div>
          <span className="tag tag-red" style={{ marginBottom: 8 }}>
            巷口黃金炸物攤・老闆接單
          </span>
          <h1
            style={{
              fontSize: '1.65rem',
              fontWeight: 900,
              margin: '0 0 6px',
              letterSpacing: '0.02em',
            }}
          >
            隨便炸？先問大家
          </h1>
          <p
            style={{
              fontSize: '0.88rem',
              color: 'var(--ink-secondary)',
              margin: 0,
            }}
          >
            客人只給預算跟人數，剩下的交給你配。
            <br />
            能不能讓整間辦公室都滿意，就看你怎麼出單。
          </p>
        </section>

        <section
          className="card"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            textAlign: 'center',
          }}
          aria-label="遊玩紀錄"
        >
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
              關卡星數
            </div>
            <div
              className="num"
              style={{
                fontSize: '1.2rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                marginTop: 2,
              }}
            >
              <StarIcon filled size={18} />
              {totalStars} / {maxStars}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
              最高紀錄
            </div>
            <div className="num" style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: 2 }}>
              {bestOverall} <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>分</span>
            </div>
          </div>
        </section>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 8 }}>
        <button type="button" className="btn-primary is-brand" onClick={onStartContinue}>
          {hasProgress ? '繼續接單' : '接第一張單'}
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button type="button" className="btn-secondary" onClick={onOpenLevels}>
            選擇關卡
          </button>
          <button type="button" className="btn-secondary" onClick={onStartRandom}>
            隨機挑戰
          </button>
        </div>

        <button
          type="button"
          className="nav-btn"
          style={{ width: '100%', borderRadius: 12 }}
          onClick={onOpenGuide}
        >
          玩法與計分規則
        </button>
      </div>
    </main>
  );
};
