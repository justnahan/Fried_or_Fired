import React from 'react';
import { MENU_BY_ID } from '../data/menu';
import { GAME_CONFIG } from '../data/config';
import type { Scenario } from '../types/game';
import { CoworkerAvatar } from './Icons';

interface BriefingScreenProps {
  scenario: Scenario;
  onStartOrder: () => void;
  onBack: () => void;
}

export const BriefingScreen: React.FC<BriefingScreenProps> = ({
  scenario,
  onStartOrder,
  onBack,
}) => {
  const lowStockItems = Object.entries(scenario.stockOverrides ?? {})
    .filter(([, count]) => count <= 4)
    .map(([id, count]) => ({
      name: MENU_BY_ID[id]?.name ?? id,
      count,
    }));

  const perPerson = Math.round(scenario.budget / scenario.people);

  return (
    <>
      <header className="top-bar">
        <button type="button" className="nav-btn" onClick={onBack}>
          ← 選關
        </button>
        <h1 className="top-bar-title">
          {scenario.levelNumber > 0
            ? `第 ${scenario.levelNumber} 關・${scenario.title}`
            : scenario.title}
        </h1>
        <span className="tag tag-muted num">{scenario.seed}</span>
      </header>

      <main className="screen-body">
        {/* Incoming Order Card */}
        <section className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-tertiary)', fontWeight: 700, marginBottom: 6 }}>
            客人備註
          </div>
          <p
            style={{
              margin: '0 0 12px',
              padding: '10px 12px',
              background: 'var(--surface-warm)',
              borderRadius: 10,
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {scenario.customerNote}
          </p>

          <div className="order-stats-row" style={{ padding: 0 }}>
            <div className="stat-chip">
              <span className="stat-label">人數</span>
              <span className="stat-value num">{scenario.people} 人</span>
            </div>
            <div className="stat-chip">
              <span className="stat-label">總預算</span>
              <span className="stat-value num">${scenario.budget}</span>
            </div>
            <div className="stat-chip">
              <span className="stat-label">取餐期限</span>
              <span className="stat-value num">{scenario.timeLimitMinutes} 分</span>
            </div>
          </div>

          <div
            style={{
              marginTop: 10,
              fontSize: '0.78rem',
              color: 'var(--ink-secondary)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 6,
            }}
          >
            <span className="num">平均每人約 ${perPerson}</span>
            <span>
              可回電確認 {scenario.askLimit} 次（每次 -{GAME_CONFIG.callTimeCostMinutes} 分）
            </span>
          </div>
        </section>

        {/* Low Stock Warning */}
        {lowStockItems.length > 0 && (
          <div className="alert-strip is-warn">
            <span>
              現場庫存偏少：
              {lowStockItems.map((i) => `${i.name}（剩 ${i.count}）`).join('、')}
            </span>
          </div>
        )}

        {/* Vertical 2-Column Coworker Grid (no horizontal scrolling) */}
        <section>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 8,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800 }}>
              {scenario.isGrouped
                ? `用餐小組（${scenario.coworkers.length} 組・共 ${scenario.people} 人）`
                : `訂餐同事（共 ${scenario.coworkers.length} 人）`}
            </h2>
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-tertiary)' }}>
              往下滑看全部
            </span>
          </div>

          <div className={`coworker-grid ${scenario.isGrouped ? 'is-grouped' : ''}`}>
            {scenario.coworkers.map((c) => (
              <div key={c.id} className="coworker-tile">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CoworkerAvatar variant={c.avatarVariant} size={34} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '0.86rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {c.name}
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--ink-tertiary)', fontWeight: 600 }}>
                      {GAME_CONFIG.appetiteLabels[c.appetite]}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  {c.publicClue}
                </div>
                {c.revealed ? (
                  <div style={{ fontSize: '0.74rem', color: 'var(--basil)', fontWeight: 700 }}>
                    {c.hiddenClue}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-tertiary)', fontWeight: 600 }}>
                    ？尚未詢問細節
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="checkout-footer">
        <button type="button" className="btn-primary is-brand" onClick={onStartOrder}>
          開始配餐
        </button>
      </footer>
    </>
  );
};
