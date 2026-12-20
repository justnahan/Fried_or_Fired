import React from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_BY_ID } from '../data/menu';
import type {
  Coworker,
  GameEvent,
  OrderLine,
  ScoreBreakdown,
} from '../types/game';

export type BossTopic = 'restrictions' | 'appetite_sharing' | 'tastes';

/**
 * Generates realistic summary answers from the company's contact person
 * without leaking individual coworker names/cards to the stall boss.
 */
export function buildBossTopicSummary(
  topic: BossTopic,
  coworkers: Coworker[]
): { title: string; answer: string; highlights: string[] } {
  const countBy = (pred: (c: Coworker) => boolean) =>
    coworkers.reduce((sum, c) => sum + (pred(c) ? c.groupSize ?? 1 : 0), 0);

  if (topic === 'restrictions') {
    const veg = countBy((c) => c.restrictions.includes('meat'));
    const noSpicy = countBy((c) => c.restrictions.includes('spicy'));
    const noSeafood = countBy((c) => c.restrictions.includes('seafood'));
    const highlights: string[] = [];
    if (veg > 0) highlights.push(`素食（不吃肉與海鮮）：${veg} 人`);
    if (noSpicy > 0) highlights.push(`完全不吃辣：${noSpicy} 人`);
    if (noSeafood > 0) highlights.push(`海鮮過敏：${noSeafood} 人`);

    if (highlights.length === 0) {
      return {
        title: '忌口與過敏',
        answer: '窗口：「我剛問了一圈，這單沒有人吃素、過敏或不吃辣，正常配就行！」',
        highlights: ['無特殊飲食禁忌'],
      };
    }
    return {
      title: '忌口與過敏',
      answer: `窗口：「還好你有問！我們這邊有 ${highlights.join('、')}，再麻煩幫我避開！」`,
      highlights,
    };
  }

  if (topic === 'appetite_sharing') {
    const big = countBy((c) => c.appetite === 'large');
    const small = countBy((c) => c.appetite === 'small');
    const late = countBy((c) => c.archetype === 'latecomer');
    const antiScramble = countBy((c) => c.archetype === 'anti_scramble');
    const highlights: string[] = [];
    if (big > 0) highlights.push(`大食量：${big} 人`);
    if (small > 0) highlights.push(`小鳥胃：${small} 人`);
    if (late > 0) highlights.push(`會晚到需留獨立一份：${late} 人`);
    if (antiScramble > 0) highlights.push(`不喜歡搶最後一塊：${antiScramble} 人`);

    return {
      title: '食量與分食習慣',
      answer:
        highlights.length > 0
          ? `窗口：「這批人裡大概有 ${highlights.join('、')}，份量跟包裝再麻煩抓一下。」`
          : '窗口：「大家食量都差不多中等，照一般人數配主食跟小點就好。」',
      highlights: highlights.length > 0 ? highlights : ['全員中等食量'],
    };
  }

  // tastes
  const meat = countBy((c) => c.archetype === 'meat_lover');
  const sweet = countBy((c) => c.archetype === 'sweet_tooth');
  const explorer = countBy((c) => c.archetype === 'explorer');
  const classic = countBy((c) => c.archetype === 'classic_fan');
  const budget = countBy((c) => c.archetype === 'budget_guardian');
  const highlights: string[] = [];
  if (meat > 0) highlights.push(`重度肉食派：${meat} 人`);
  if (classic > 0) highlights.push(`愛吃基本經典款：${classic} 人`);
  if (sweet > 0) highlights.push(`想吃甜食或飲料：${sweet} 人`);
  if (explorer > 0) highlights.push(`喜歡種類多樣：${explorer} 人`);
  if (budget > 0) highlights.push(`在意預算花在刀口上：${budget} 人`);

  return {
    title: '口味偏好',
    answer:
      highlights.length > 0
        ? `窗口：「我大概聽一下，裡面有 ${highlights.join('、')}。」`
        : '窗口：「大家口味都蠻大眾的，經典款配一點小菜就穩了！」',
    highlights: highlights.length > 0 ? highlights : ['大眾經典口味'],
  };
}

/* ---------------- 1. Boss Order Notes Drawer ---------------- */
interface OrderNotesDrawerProps {
  customerNote: string;
  askedTopics: BossTopic[];
  coworkers: Coworker[];
  onClose: () => void;
}

export const OrderNotesDrawer: React.FC<OrderNotesDrawerProps> = ({
  customerNote,
  askedTopics,
  coworkers,
  onClose,
}) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="老闆訂單筆記">
    <div className="modal-sheet">
      <div className="modal-header">
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
          訂單筆記
        </h2>
        <button type="button" className="nav-btn" onClick={onClose} aria-label="關閉">
          關閉
        </button>
      </div>
      <div className="modal-body">
        <div className="card" style={{ background: 'var(--surface-warm)' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--ink-tertiary)', fontWeight: 700, marginBottom: 4 }}>
            客人一開始的備註
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem', fontWeight: 600 }}>{customerNote}</p>
        </div>

        {askedTopics.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--ink-secondary)', padding: '20px 14px' }}>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>
              還沒回電問過窗口，目前只知道總人數跟預算。
            </p>
          </div>
        ) : (
          askedTopics.map((topic) => {
            const summary = buildBossTopicSummary(topic, coworkers);
            return (
              <div key={topic} className="card">
                <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 4 }}>
                  已確認：{summary.title}
                </div>
                <p style={{ margin: '0 0 8px', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {summary.answer}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {summary.highlights.map((h) => (
                    <span
                      key={h}
                      className={`tag ${topic === 'restrictions' && h !== '無特殊飲食禁忌' ? 'tag-red' : 'tag-green'}`}
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-secondary" onClick={onClose}>
          回到攤位
        </button>
      </div>
    </div>
  </div>
);

/* ---------------- 2. Boss Callback Modal (Ask Contact Person) ---------------- */
interface CallModalProps {
  callsRemaining: number;
  askedTopics: BossTopic[];
  onAskTopic: (topic: BossTopic) => void;
  onClose: () => void;
}

const CALL_TOPICS: { id: BossTopic; title: string; subtitle: string }[] = [
  {
    id: 'restrictions',
    title: '「請問有人吃素、過敏或不吃辣嗎？」',
    subtitle: '確認這單有沒有素食者、海鮮過敏或不吃辣的人數',
  },
  {
    id: 'appetite_sharing',
    title: '「大家食量偏大還是偏小？有人會晚到嗎？」',
    subtitle: '了解大食量、小鳥胃，以及是否需要留獨立一人份',
  },
  {
    id: 'tastes',
    title: '「口味上大家都偏吃肉、基本款還是想配甜的？」',
    subtitle: '掌握肉食派、甜食控、嘗鮮派與預算控的大致比例',
  },
];

export const CallModal: React.FC<CallModalProps> = ({
  callsRemaining,
  askedTopics,
  onAskTopic,
  onClose,
}) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="回電問窗口">
    <div className="modal-sheet">
      <div className="modal-header">
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
          回電問訂餐窗口（剩 {callsRemaining} 次）
        </h2>
        <button type="button" className="nav-btn" onClick={onClose} aria-label="關閉">
          關閉
        </button>
      </div>
      <div className="modal-body">
        <div className="alert-strip is-warn">
          <span>每次打電話會多花 {GAME_CONFIG.callTimeCostMinutes} 分鐘出餐時間。</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {CALL_TOPICS.map((t) => {
            const alreadyAsked = askedTopics.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                disabled={alreadyAsked}
                className="card"
                style={{
                  textAlign: 'left',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  borderColor: alreadyAsked ? 'var(--border)' : 'var(--border-strong)',
                }}
                onClick={() => onAskTopic(t.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{t.title}</span>
                  {alreadyAsked && <span className="tag tag-green">已問過</span>}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                  {t.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-secondary" onClick={onClose}>
          先不打了
        </button>
      </div>
    </div>
  </div>
);

/* ---------------- 3. Random Event Modal ---------------- */
interface EventModalProps {
  event: GameEvent;
  orderLines: OrderLine[];
  onChoose: (choiceId: string) => void;
}

const SLOW_FRY_IDS = new Set([
  'chicken_cutlet',
  'chicken_drumstick',
  'popcorn_large',
  'set_party_share',
]);

export const EventModal: React.FC<EventModalProps> = ({
  event,
  orderLines,
  onChoose,
}) => {
  const affectedSlowItems =
    event.id === 'rain_delay'
      ? orderLines
          .filter((l) => l.quantity > 0 && SLOW_FRY_IDS.has(l.itemId))
          .map((l) => `${MENU_BY_ID[l.itemId]?.name ?? l.itemId}×${l.quantity}`)
      : [];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={event.title}>
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
            突發狀況：{event.title}
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink)' }}>
            {event.description}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            {event.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className="card"
                style={{
                  textAlign: 'left',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  borderColor: 'var(--border-strong)',
                }}
                onClick={() => onChoose(choice.id)}
              >
                <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>{choice.label}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  {choice.description}
                </span>
                {choice.id === 'fast_fry_only' && affectedSlowItems.length > 0 && (
                  <span className="tag tag-red" style={{ alignSelf: 'flex-start', whiteSpace: 'normal' }}>
                    會移出已夾的：{affectedSlowItems.join('、')}（自動退回預算）
                  </span>
                )}
                <span className="tag tag-amber" style={{ alignSelf: 'flex-start', marginTop: 2 }}>
                  {choice.effectSummary}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 4. Pre-Submit Confirmation Modal ---------------- */
interface ConfirmModalProps {
  orderLines: OrderLine[];
  preview: ScoreBreakdown;
  effectiveBudget: number;
  effectiveTimeLimit: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  orderLines,
  preview,
  effectiveBudget,
  effectiveTimeLimit,
  onCancel,
  onConfirm,
}) => {
  const activeLines = orderLines.filter((l) => l.quantity > 0);
  const {
    customerTotal,
    giftCost,
    budgetRemaining,
    mainCount,
    peopleCount,
    totalServings,
    estimatedFryMinutes,
    overTime,
    uniqueItemCount,
  } = preview.metrics;

  const warnings: string[] = [];
  if (mainCount < peopleCount) {
    warnings.push(`主食份數少於人數（${mainCount}/${peopleCount}）。`);
  }
  if (budgetRemaining / effectiveBudget > 0.25) {
    warnings.push(`預算剩餘 $${budgetRemaining}（超過 25%）。`);
  }
  if (overTime) {
    warnings.push(`預估炸製 ${estimatedFryMinutes} 分鐘，超出期限 ${effectiveTimeLimit} 分鐘。`);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="確認出餐">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
            出餐前最後確認
          </h2>
          <button type="button" className="nav-btn" onClick={onCancel} aria-label="關閉">
            關閉
          </button>
        </div>
        <div className="modal-body">
          {warnings.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {warnings.map((w, idx) => (
                <div key={idx} className="alert-strip is-warn">
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Boss Basket Summary + Estimated Allocation Preview */}
          <section className="card">
            <div className="order-stats-row" style={{ padding: 0, marginBottom: 10 }}>
              <div className="stat-chip">
                <span className="stat-label">主食 / 人數</span>
                <span className="stat-value num">{mainCount} / {peopleCount}</span>
              </div>
              <div className="stat-chip">
                <span className="stat-label">總份數</span>
                <span className="stat-value num">{totalServings} 份</span>
              </div>
              <div className="stat-chip">
                <span className="stat-label">品項種類</span>
                <span className="stat-value num">{uniqueItemCount} 種</span>
              </div>
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 6 }}>
              預估分食狀況（出餐前試算）
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
              {(() => {
                const okCount = preview.coworkerResults
                  .filter(
                    (r) =>
                      r.satietyReceived >= r.satietyTargetMin &&
                      r.satietyReceived <= r.satietyTargetMax * 1.15
                  )
                  .reduce((s, r) => s + r.groupSize, 0);
                const hungryCount = preview.coworkerResults
                  .filter((r) => r.satietyReceived < r.satietyTargetMin)
                  .reduce((s, r) => s + r.groupSize, 0);
                const overCount = preview.coworkerResults
                  .filter((r) => r.satietyReceived > r.satietyTargetMax * 1.15)
                  .reduce((s, r) => s + r.groupSize, 0);
                return (
                  <>
                    <span className="tag tag-green num">吃得剛好：{okCount} 人</span>
                    {hungryCount > 0 && (
                      <span className="tag tag-amber num">可能吃不飽：{hungryCount} 人</span>
                    )}
                    {overCount > 0 && (
                      <span className="tag tag-red num">可能太撐浪費：{overCount} 人</span>
                    )}
                  </>
                );
              })()}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {preview.coworkerResults.map((r, idx) => {
                const status =
                  r.satietyReceived < r.satietyTargetMin
                    ? '偏餓'
                    : r.satietyReceived > r.satietyTargetMax * 1.15
                      ? '太撐'
                      : '剛好';
                const statusTag =
                  status === '剛好'
                    ? 'tag-green'
                    : status === '偏餓'
                      ? 'tag-amber'
                      : 'tag-red';
                const label = r.groupSize > 1 ? `第 ${idx + 1} 組（${r.groupSize}人）` : `第 ${idx + 1} 位客人`;
                return (
                  <div
                    key={r.coworkerId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.76rem',
                      padding: '3px 0',
                      borderBottom: '1px dashed var(--border)',
                    }}
                  >
                    <span>
                      <strong>{label}</strong>
                      <span style={{ color: 'var(--ink-tertiary)', marginLeft: 5 }}>
                        {r.hasMain ? '有主食' : '缺主食'}
                      </span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span className="num" style={{ color: 'var(--ink-secondary)' }}>
                        飽足 {r.satietyReceived}/{r.satietyTargetMin}–{r.satietyTargetMax}
                      </span>
                      <span className={`tag ${statusTag}`}>{status}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Itemized Receipt */}
          <section className="card">
            <h3 style={{ margin: '0 0 8px', fontSize: '0.88rem', fontWeight: 800 }}>
              這籃打包明細（{uniqueItemCount} 種・共{' '}
              {activeLines.reduce((s, l) => s + l.quantity, 0)} 份）
            </h3>
            <p style={{ margin: '0 0 8px', fontSize: '0.74rem', color: 'var(--ink-tertiary)' }}>
              預估油鍋炸時：{estimatedFryMinutes} / {effectiveTimeLimit} 分（同時可炸 3 份）
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
              {activeLines.map((line, i) => {
                const item = MENU_BY_ID[line.itemId];
                if (!item) return null;
                return (
                  <div
                    key={`${line.itemId}-${line.gifted ? 'g' : 'p'}-${i}`}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}
                  >
                    <span>
                      {item.name} × {line.quantity}
                      {line.gifted && (
                        <span className="tag tag-green" style={{ marginLeft: 5 }}>
                          招待
                        </span>
                      )}
                    </span>
                    <span className="num" style={{ fontWeight: 700 }}>
                      {line.gifted
                        ? `成本 $${Math.round(item.price * GAME_CONFIG.gift.costMultiplier) * line.quantity}`
                        : `$${item.price * line.quantity}`}
                    </span>
                  </div>
                );
              })}
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.9rem' }}>
              <span>總計（預算 ${effectiveBudget}）</span>
              <span className="num">${customerTotal}</span>
            </div>
            {giftCost > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--basil)', marginTop: 4 }}>
                <span>老闆招待成本（不收客人錢）</span>
                <span className="num">${giftCost}</span>
              </div>
            )}
          </section>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            再調整一下
          </button>
          <button type="button" className="btn-primary is-brand" onClick={onConfirm}>
            起鍋打包出餐
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 5. Short Visual Guide Modal ---------------- */
interface GuideModalProps {
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="玩法與計分規則">
    <div className="modal-sheet">
      <div className="modal-header">
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
          玩法與計分規則
        </h2>
        <button type="button" className="nav-btn" onClick={onClose} aria-label="關閉">
          關閉
        </button>
      </div>
      <div className="modal-body" style={{ fontSize: '0.85rem' }}>
        <div className="card">
          <strong>老闆接單與回電</strong>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            你扮演鹹酥雞攤老闆，客人只給預算跟人數，不會告訴你每個同事的喜好。每局可以回電問窗口 2 個問題（忌口／食量／口味），每次多花 {GAME_CONFIG.callTimeCostMinutes} 分鐘。
          </p>
        </div>
        <div className="card">
          <strong>備料庫存與老闆招待</strong>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            攤位備料有上限；下方「老闆招待區」可以免費加菜給客人，不計入對方預算，但招待太多會吃掉你的成本分。
          </p>
        </div>
        <div className="card">
          <strong>總分 1000 分組成</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: 'var(--ink-secondary)', display: 'flex', flexDirection: 'column', gap: 3 }}>
            <li>平均滿意度（400）＋ 最低滿意度（200）</li>
            <li>公平性（150）：每人主食覆蓋與熱門品項可分性</li>
            <li>預算使用（100）：剩 0–5% 最佳，剩太多扣分</li>
            <li>浪費控制（80）＋ 種類多樣性（70）</li>
            <li>踩到素食、過敏或不吃辣禁忌會直接重扣分</li>
          </ul>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-primary" onClick={onClose}>
          知道了
        </button>
      </div>
    </div>
  </div>
);
