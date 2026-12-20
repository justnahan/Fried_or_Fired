import React, { useState } from 'react';
import { MENU_BY_ID } from '../data/menu';
import { GAME_CONFIG } from '../data/config';
import type { Scenario } from '../types/game';
import { CoworkerAvatar } from './Icons';
import type { AvatarMood } from './Icons';
import { buildBossTopicSummary } from './Modals';
import type { BossTopic } from './Modals';

interface BriefingScreenProps {
  scenario: Scenario;
  callsUsed: number;
  askedTopics: BossTopic[];
  effectiveTimeLimit: number;
  onAskTopicAtCounter: (topic: BossTopic) => void;
  onStartOrder: () => void;
  onBack: () => void;
}

const DIALOGUE_OPTIONS: { id: BossTopic; prompt: string }[] = [
  { id: 'restrictions', prompt: '「等等，有人吃素、過敏或不吃辣嗎？」' },
  { id: 'appetite_sharing', prompt: '「大家食量怎麼樣？有人會晚到嗎？」' },
  { id: 'tastes', prompt: '「口味上比較偏吃肉、經典還是甜的？」' },
];

export const BriefingScreen: React.FC<BriefingScreenProps> = ({
  scenario,
  callsUsed,
  askedTopics,
  effectiveTimeLimit,
  onAskTopicAtCounter,
  onStartOrder,
  onBack,
}) => {
  const [latestTopic, setLatestTopic] = useState<BossTopic | null>(
    askedTopics.length > 0 ? askedTopics[askedTopics.length - 1] : null
  );

  const callsRemaining = Math.max(0, scenario.askLimit - callsUsed);
  const lowStockItems = Object.entries(scenario.stockOverrides ?? {})
    .filter(([, count]) => count <= 4)
    .map(([id, count]) => ({
      name: MENU_BY_ID[id]?.name ?? id,
      count,
    }));

  const latestSummary = latestTopic
    ? buildBossTopicSummary(latestTopic, scenario.coworkers)
    : null;

  const customerMood: AvatarMood = !latestTopic
    ? 'neutral'
    : latestTopic === 'restrictions' &&
        latestSummary?.highlights[0] !== '無特殊飲食禁忌'
      ? 'shocked'
      : 'happy';

  const handleAsk = (topic: BossTopic) => {
    if (callsRemaining <= 0 || askedTopics.includes(topic)) return;
    setLatestTopic(topic);
    onAskTopicAtCounter(topic);
  };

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
        <span className="tag tag-muted num">{effectiveTimeLimit} 分</span>
      </header>

      <main className="screen-body desktop-two-col has-sticky-footer" style={{ gap: 12 }}>
        {/* Left on desktop: Counter Scene + Speech Bubble */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Good Pizza, Great Pizza Style Counter Scene with Customer */}
          <section className="counter-scene">
            <img
              src="./images/stall-hero.jpg"
              alt="巷口黃金炸物攤櫃檯"
              className="counter-scene-bg"
            />
            <div className="counter-customer-stage">
              <div className="counter-order-badge">
                <span className="counter-pill num">
                  {scenario.people} 人單・預算 ${scenario.budget}
                </span>
                <span className="counter-pill num">
                  期限 {effectiveTimeLimit} 分
                </span>
              </div>

              <div className="counter-customer-frame">
                <CoworkerAvatar
                  variant={(scenario.levelNumber + 2) % 12}
                  size={76}
                  mood={customerMood}
                />
                <span className="counter-nameplate">
                  {scenario.contactName ?? '訂餐窗口'}
                </span>
              </div>
            </div>
          </section>

          {/* Comic Speech Bubble */}
          <section className="speech-bubble" aria-live="polite">
            <p
              style={{
                margin: 0,
                fontSize: '0.94rem',
                fontWeight: 700,
                lineHeight: 1.5,
                color: 'var(--ink)',
              }}
            >
              {latestSummary ? latestSummary.answer : scenario.customerNote}
            </p>

            {/* Sticky note tags of everything confirmed so far */}
            {askedTopics.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 5,
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: '1px dashed var(--border-strong)',
                }}
              >
                {askedTopics.flatMap((t) =>
                  buildBossTopicSummary(t, scenario.coworkers).highlights.map(
                    (h) => (
                      <span
                        key={`${t}-${h}`}
                        className={`tag ${
                          t === 'restrictions' && h !== '無特殊飲食禁忌'
                            ? 'tag-red'
                            : 'tag-green'
                        }`}
                      >
                        {h}
                      </span>
                    )
                  )
                )}
              </div>
            )}
          </section>
        </div>

        {/* Right on desktop: Low stock alert + Dialogue Replies */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {lowStockItems.length > 0 && (
            <div className="alert-strip is-warn">
              <span>
                攤位備料提醒：
                {lowStockItems.map((i) => `${i.name}（剩 ${i.count}）`).join('、')}
              </span>
            </div>
          )}

          {/* Boss Dialogue Replies (like "What?" in Good Pizza, Great Pizza) */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.78rem',
                color: 'var(--ink-secondary)',
                fontWeight: 700,
                padding: '0 2px',
              }}
            >
              <span>趁客人還在，先追問一句？（剩 {callsRemaining} 次）</span>
              <span className="num">每次 -{GAME_CONFIG.callTimeCostMinutes} 分</span>
            </div>

            {DIALOGUE_OPTIONS.map((opt) => {
              const asked = askedTopics.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={asked || callsRemaining <= 0}
                  className={`dialogue-reply-btn ${asked ? 'is-asked' : ''}`}
                  onClick={() => handleAsk(opt.id)}
                >
                  <span>{opt.prompt}</span>
                  <span className="num" style={{ fontSize: '0.74rem', flexShrink: 0 }}>
                    {asked ? '已問' : `-${GAME_CONFIG.callTimeCostMinutes}分`}
                  </span>
                </button>
              );
            })}
          </section>
        </div>
      </main>

      <footer className="checkout-footer">
        <button type="button" className="btn-primary is-brand" onClick={onStartOrder}>
          「好，馬上開炸！」
        </button>
      </footer>
    </>
  );
};
