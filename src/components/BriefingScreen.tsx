import React from 'react';
import { MENU_BY_ID } from '../data/menu';
import { GAME_CONFIG } from '../data/config';
import type { Scenario } from '../types/game';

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
        {/* Stall Counter Visual */}
        <section className="stall-hero-card">
          <img
            src="./images/stall-hero.jpg"
            alt="巷口黃金炸物攤"
            className="stall-hero-img"
            style={{ height: 150 }}
          />
          <div className="stall-hero-overlay" style={{ padding: 12 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.9 }}>
              新來電訂單・訂餐窗口聯絡
            </span>
            <strong style={{ fontSize: '1.05rem' }}>
              {scenario.people} 人團體單（預算 ${scenario.budget}）
            </strong>
          </div>
        </section>

        {/* Contact Person Message */}
        <section className="card">
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-tertiary)', fontWeight: 700, marginBottom: 6 }}>
            訂餐窗口說：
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
              配餐時可回電問窗口 {scenario.askLimit} 次（每次 -{GAME_CONFIG.callTimeCostMinutes} 分）
            </span>
          </div>
        </section>

        {/* Low Stock Warning */}
        {lowStockItems.length > 0 && (
          <div className="alert-strip is-warn">
            <span>
              攤位備料偏少：
              {lowStockItems.map((i) => `${i.name}（剩 ${i.count}）`).join('、')}
            </span>
          </div>
        )}

        {/* Boss Perspective Note */}
        <section className="card" style={{ background: 'var(--surface-warm)' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 4 }}>
            老闆接單備忘
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            你並不知道對方辦公室裡每個人叫什麼名字或愛吃什麼——只能從預算、人數判斷，或在開炸前回電跟訂餐窗口多問兩句（例如有沒有人吃素、過敏、不吃辣或食量偏大）。
          </p>
        </section>
      </main>

      <footer className="checkout-footer">
        <button type="button" className="btn-primary is-brand" onClick={onStartOrder}>
          開始夾菜配餐
        </button>
      </footer>
    </>
  );
};
