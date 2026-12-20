import React, { useState } from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_BY_ID } from '../data/menu';
import type { OrderLine, Scenario, ScoreBreakdown } from '../types/game';
import { CoworkerAvatar, StarIcon } from './Icons';
import type { AvatarMood } from './Icons';

interface ResultScreenProps {
  scenario: Scenario;
  result: ScoreBreakdown;
  orderLines: OrderLine[];
  hasNextLevel: boolean;
  onReplaySame: () => void;
  onNextLevel: () => void;
  onNewRandomSeed: () => void;
  onBackToLevels: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  scenario,
  result,
  orderLines,
  hasNextLevel,
  onReplaySame,
  onNextLevel,
  onNewRandomSeed,
  onBackToLevels,
}) => {
  const isRandom = scenario.levelNumber === 0;
  const activeLines = orderLines.filter((l) => l.quantity > 0);
  const [showAllReactions, setShowAllReactions] = useState(
    result.coworkerResults.length <= 6
  );

  // When collapsed on large orders, show lowest 2 + highest 2 representatives
  const displayedReactions = (() => {
    if (showAllReactions || result.coworkerResults.length <= 6) {
      return result.coworkerResults;
    }
    const sorted = [...result.coworkerResults].sort(
      (a, b) => a.satisfaction - b.satisfaction
    );
    const picked = new Map<string, (typeof sorted)[0]>();
    for (const r of sorted.slice(0, 2)) picked.set(r.coworkerId, r);
    for (const r of sorted.slice(-2)) picked.set(r.coworkerId, r);
    return Array.from(picked.values());
  })();

  const remainPct = Math.round(result.metrics.budgetRemainingRatio * 100);

  const breakdownRows = [
    { label: '平均滿意度', hint: '全體加權平均', value: result.averageSatisfaction, max: 400, color: 'var(--basil)' },
    { label: '最低滿意度', hint: '照顧最不滿的人', value: result.minSatisfaction, max: 200, color: 'var(--basil)' },
    {
      label: '公平性',
      hint: `主食 ${result.metrics.mainCount}/${result.metrics.peopleCount} ＋ 獨立／分食均勻`,
      value: result.fairness,
      max: 150,
      color: 'var(--amber)',
    },
    {
      label: '預算使用',
      hint: `剩餘 ${remainPct}%（0–6% 滿分，越接近越好）`,
      value: result.budgetUse,
      max: 100,
      color: 'var(--amber)',
    },
    {
      label: '浪費控制',
      hint: result.metrics.wasteUnits === 0 ? '零浪費' : `超出食量／剩餘 ${result.metrics.wasteUnits} 份`,
      value: result.waste,
      max: 80,
      color: '#4A6FA5',
    },
    {
      label: '種類多樣性',
      hint: `共 ${result.metrics.uniqueItemCount} 種（5 種以上滿分）`,
      value: result.variety,
      max: 70,
      color: '#7D5BA6',
    },
  ];

  return (
    <>
      <header className="top-bar">
        <button type="button" className="nav-btn" onClick={onBackToLevels}>
          ← 選關
        </button>
        <h1 className="top-bar-title">出餐結算</h1>
        <span className="tag tag-muted num">{scenario.seed}</span>
      </header>

      <main className="screen-body desktop-two-col has-sticky-footer">
        {/* Left on desktop: Serving Spread + Score + 3 Key Reasons + Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <section className="card" style={{ textAlign: 'center', padding: '14px 14px 18px' }}>
            <img
              src="./images/serving-bag.jpg"
              alt="剛炸好的鹹酥雞整桌出餐"
              className="result-hero-img"
            />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 6 }} aria-label={`獲得 ${result.stars} 顆星`}>
              {[1, 2, 3].map((n) => (
                <StarIcon key={n} filled={result.stars >= n} size={30} />
              ))}
            </div>
            <div className="num" style={{ fontSize: '2.3rem', fontWeight: 900, lineHeight: 1.1 }}>
              {result.total}
              <span style={{ fontSize: '0.95rem', color: 'var(--ink-tertiary)', marginLeft: 4 }}>
                / 1000
              </span>
            </div>
            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.95rem',
                fontWeight: 700,
                color: result.stars >= 2 ? 'var(--basil)' : 'var(--brand)',
              }}
            >
              「{result.endingText}」
            </p>
          </section>

          {/* 3 Key Reasons */}
          <section className="card">
            <h2 style={{ margin: '0 0 8px', fontSize: '0.92rem', fontWeight: 800 }}>
              這次的 3 個關鍵原因
            </h2>
            <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem', color: 'var(--ink)' }}>
              {result.reasons.map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ol>
          </section>

          {/* 6-Dimension Score Breakdown */}
          <section className="card">
            <h2 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 800 }}>
              分數細項
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {breakdownRows.map((row) => {
                const pct = Math.max(0, Math.min(100, (row.value / row.max) * 100));
                return (
                  <div key={row.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', fontWeight: 700, marginBottom: 3, gap: 6 }}>
                      <span>
                        {row.label}
                        <span style={{ fontSize: '0.7rem', color: 'var(--ink-tertiary)', fontWeight: 500, marginLeft: 5 }}>
                          {row.hint}
                        </span>
                      </span>
                      <span className="num" style={{ flexShrink: 0 }}>
                        {row.value} / {row.max}
                      </span>
                    </div>
                    <div className="score-bar-track">
                      <div
                        className="score-bar-fill"
                        style={{ width: `${pct}%`, background: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {(result.giftAdjustment !== 0 || result.restrictionPenalty > 0 || result.metrics.overTime) && (
              <>
                <hr className="divider" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 700 }}>
                  {result.giftAdjustment !== 0 && (
                    <div style={{ color: result.giftAdjustment > 0 ? 'var(--basil)' : 'var(--brand)' }}>
                      招待調整：{result.giftAdjustment > 0 ? `+${result.giftAdjustment}` : result.giftAdjustment} 分（成本 ${result.metrics.giftCost}）
                    </div>
                  )}
                  {result.restrictionPenalty > 0 && (
                    <div style={{ color: 'var(--brand)' }}>
                      禁忌違規扣分：-{result.restrictionPenalty} 分
                    </div>
                  )}
                  {result.metrics.overTime && (
                    <div style={{ color: 'var(--brand)' }}>
                      超時扣分：預估 {result.metrics.estimatedFryMinutes} 分鐘（每超時 1 分鐘扣 {GAME_CONFIG.overtimePenaltyPerMinute} 分）
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>

        {/* Right on desktop: Office Reactions + Receipt */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800 }}>
                這單送到辦公室後的大家反應（{result.coworkerResults.length} {scenario.isGrouped ? '組' : '人'}）
              </h2>
              {result.coworkerResults.length > 6 && (
                <button
                  type="button"
                  className="nav-btn"
                  style={{ minHeight: 34, fontSize: '0.74rem' }}
                  onClick={() => setShowAllReactions((v) => !v)}
                >
                  {showAllReactions ? '只看代表' : '展開全部'}
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {displayedReactions.map((c, idx) => {
                const orig = scenario.coworkers.find((x) => x.id === c.coworkerId);
                const tagClass = c.restrictionViolated
                  ? 'tag-red'
                  : c.satisfaction >= 80
                    ? 'tag-green'
                    : c.satisfaction >= 55
                      ? 'tag-amber'
                      : 'tag-red';

                return (
                  <article
                    key={c.coworkerId}
                    className="card"
                    style={{
                      borderColor: c.restrictionViolated ? 'var(--brand)' : 'var(--border)',
                      background: c.restrictionViolated ? 'var(--brand-soft)' : 'var(--surface)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <CoworkerAvatar
                        variant={orig?.avatarVariant ?? idx}
                        size={38}
                        mood={
                          (c.restrictionViolated
                            ? 'shocked'
                            : c.satisfaction >= 80
                              ? 'happy'
                              : c.satisfaction < 55
                                ? 'sad'
                                : 'neutral') as AvatarMood
                        }
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{c.name}</strong>
                            <span className="tag tag-muted">{c.archetypeLabel}</span>
                          </div>
                          <span className={`tag ${tagClass} num`}>
                            {c.satisfaction} 分
                          </span>
                        </div>
                        <p style={{ margin: '4px 0 0', fontSize: '0.82rem', fontWeight: 600 }}>
                          「{c.reaction}」
                        </p>
                      </div>
                    </div>

                    {c.restrictionViolated && (
                      <div className="alert-strip is-error" style={{ marginTop: 6, padding: '5px 8px' }}>
                        禁忌違規：不可吃{' '}
                        {c.violatedTags.map((t) => GAME_CONFIG.tagLabels[t]).join('、')}
                      </div>
                    )}

                    <div style={{ marginTop: 6, fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>
                      分到：
                      {c.assignedItems.length > 0
                        ? c.assignedItems.map((it) => `${it.itemName}×${it.portions}`).join('、')
                        : '（無可吃品項）'}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="card">
            <h2 style={{ margin: '0 0 8px', fontSize: '0.88rem', fontWeight: 800 }}>
              出餐明細
            </h2>
            <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {activeLines.map((l, idx) => {
                const item = MENU_BY_ID[l.itemId];
                if (!item) return null;
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      {item.name} × {l.quantity} {l.gifted ? '（招待）' : ''}
                    </span>
                    <span className="num">
                      {l.gifted ? '$0（招待）' : `$${item.price * l.quantity}`}
                    </span>
                  </div>
                );
              })}
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 800 }}>
              <span>花費 / 預算剩餘</span>
              <span className="num">
                ${result.metrics.customerTotal} / 剩 ${result.metrics.budgetRemaining}
              </span>
            </div>
          </section>
        </div>
      </main>

      <footer className="checkout-footer is-static-footer">
        {hasNextLevel && !isRandom ? (
          <button type="button" className="btn-primary is-brand" onClick={onNextLevel}>
            下一關
          </button>
        ) : isRandom ? (
          <button type="button" className="btn-primary is-brand" onClick={onNewRandomSeed}>
            換新種子再來一局
          </button>
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button type="button" className="btn-secondary" onClick={onReplaySame}>
            重玩這關
          </button>
          <button type="button" className="btn-secondary" onClick={onBackToLevels}>
            回選關
          </button>
        </div>
      </footer>
    </>
  );
};
