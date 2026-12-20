import React from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_BY_ID } from '../data/menu';
import type {
  Coworker,
  GameEvent,
  OrderLine,
  ScoreBreakdown,
} from '../types/game';
import { CoworkerAvatar } from './Icons';

/* ---------------- 1. Coworker Drawer ---------------- */
interface CoworkerDrawerProps {
  coworkers: Coworker[];
  isGrouped?: boolean;
  onClose: () => void;
}

export const CoworkerDrawer: React.FC<CoworkerDrawerProps> = ({
  coworkers,
  isGrouped,
  onClose,
}) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="同事名單">
    <div className="modal-sheet">
      <div className="modal-header">
        <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
          {isGrouped ? '用餐小組名單' : '訂餐同事名單'}
        </h2>
        <button type="button" className="nav-btn" onClick={onClose} aria-label="關閉">
          關閉
        </button>
      </div>
      <div className="modal-body">
        {coworkers.map((c) => (
          <div key={c.id} className="card" style={{ display: 'flex', gap: 10 }}>
            <CoworkerAvatar variant={c.avatarVariant} size={38} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.9rem' }}>{c.name}</strong>
                <span className="tag tag-muted">
                  {GAME_CONFIG.appetiteLabels[c.appetite]}
                </span>
                {c.revealed && (
                  <span className="tag tag-green">{c.archetypeLabel}</span>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                {c.publicClue}
              </div>
              {c.revealed ? (
                <div style={{ marginTop: 5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--basil)' }}>
                    {c.hiddenClue}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {c.likes.map((t) => (
                      <span key={t} className="tag tag-amber">
                        喜歡：{GAME_CONFIG.tagLabels[t]}
                      </span>
                    ))}
                    {c.restrictions.map((t) => (
                      <span key={t} className="tag tag-red">
                        不可吃：{GAME_CONFIG.tagLabels[t]}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-tertiary)', marginTop: 4 }}>
                  ？詳細需求尚未確認
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-secondary" onClick={onClose}>
          回到點餐
        </button>
      </div>
    </div>
  </div>
);

/* ---------------- 2. Phone Call Modal ---------------- */
interface CallModalProps {
  coworkers: Coworker[];
  callsRemaining: number;
  onAskRestrictions: () => void;
  onAskCoworker: (coworkerId: string) => void;
  onClose: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  coworkers,
  callsRemaining,
  onAskRestrictions,
  onAskCoworker,
  onClose,
}) => {
  const unrevealed = coworkers.filter((c) => !c.revealed);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="回電確認">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
            回電跟窗口確認（剩 {callsRemaining} 次）
          </h2>
          <button type="button" className="nav-btn" onClick={onClose} aria-label="關閉">
            關閉
          </button>
        </div>
        <div className="modal-body">
          <div className="alert-strip is-warn">
            <span>每次打電話會花掉 {GAME_CONFIG.callTimeCostMinutes} 分鐘出餐時間。</span>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '12px 14px', height: 'auto', gap: 2 }}
            onClick={onAskRestrictions}
          >
            <span>問全體：「有沒有人吃素、過敏或不吃辣？」</span>
            <span style={{ fontSize: '0.76rem', opacity: 0.8, fontWeight: 500 }}>
              一次問出所有有飲食禁忌的人
            </span>
          </button>

          <hr className="divider" />

          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
            或單獨問某一位的口味：
          </div>

          {unrevealed.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              所有人的需求都已經確認過了。
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {unrevealed.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    textAlign: 'left',
                    width: '100%',
                  }}
                  onClick={() => onAskCoworker(c.id)}
                >
                  <CoworkerAvatar variant={c.avatarVariant} size={34} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{c.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                      {c.publicClue}
                    </div>
                  </div>
                  <span className="tag tag-muted">詢問</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            先不打了
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 3. Random Event Modal ---------------- */
interface EventModalProps {
  event: GameEvent;
  onChoose: (choiceId: string) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ event, onChoose }) => (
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
  const { customerTotal, giftCost, budgetRemaining, mainCount, peopleCount, estimatedFryMinutes, overTime } =
    preview.metrics;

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
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="確認訂單">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
            確認出餐內容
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

          {/* Itemized Receipt */}
          <section className="card">
            <h3 style={{ margin: '0 0 8px', fontSize: '0.88rem', fontWeight: 800 }}>
              點餐明細（{activeLines.length} 項）
            </h3>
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

          {/* Brief Allocation Preview */}
          <section className="card">
            <h3 style={{ margin: '0 0 8px', fontSize: '0.88rem', fontWeight: 800 }}>
              預估分配
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {preview.coworkerResults.map((r) => (
                <div
                  key={r.coworkerId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    padding: '4px 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span>
                    <strong>{r.name}</strong>
                    <span
                      className={`tag ${r.hasMain ? 'tag-green' : 'tag-red'}`}
                      style={{ marginLeft: 6 }}
                    >
                      {r.hasMain ? '有主食' : '缺主食'}
                    </span>
                  </span>
                  <span className="num" style={{ color: 'var(--ink-secondary)' }}>
                    飽足 {r.satietyReceived}/{r.satietyTargetMin}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            再調整一下
          </button>
          <button type="button" className="btn-primary is-brand" onClick={onConfirm}>
            確認出餐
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
          <strong>接單與回電</strong>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            客人只給總預算跟人數，部分人的忌口或習慣不會一開始就講。每局可回電確認 2 次，每次會多花 {GAME_CONFIG.callTimeCostMinutes} 分鐘出餐時間。
          </p>
        </div>
        <div className="card">
          <strong>庫存與招待</strong>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>
            現場品項有庫存上限；部分蔬菜與豆類可以由老闆招待，不計入客人預算，但招待太多會吃掉成本分數。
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
