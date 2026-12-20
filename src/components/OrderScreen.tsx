import React, { useState } from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_BY_ID, MENU_ITEMS } from '../data/menu';
import type {
  AppliedEventEffect,
  MenuItem,
  OrderLine,
  Scenario,
  ScoreBreakdown,
} from '../types/game';
import { FoodIcon } from './Icons';

type ShelfTab = 'meat_snack' | 'veg_sweet_set';

interface OrderScreenProps {
  scenario: Scenario;
  effectiveBudget: number;
  effectivePeople: number;
  effectiveTimeLimit: number;
  stockMap: Record<string, number>;
  orderLines: OrderLine[];
  callsUsed: number;
  askedTopicsCount: number;
  appliedEvent: AppliedEventEffect | null;
  preview: ScoreBreakdown;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
  onOpenCallModal: () => void;
  onOpenNotesDrawer: () => void;
  onRequestConfirm: () => void;
  onBack: () => void;
}

export const OrderScreen: React.FC<OrderScreenProps> = ({
  scenario,
  effectiveBudget,
  effectivePeople,
  effectiveTimeLimit,
  stockMap,
  orderLines,
  callsUsed,
  askedTopicsCount,
  appliedEvent,
  preview,
  onChangeQuantity,
  onOpenCallModal,
  onOpenNotesDrawer,
  onRequestConfirm,
  onBack,
}) => {
  const [shelf, setShelf] = useState<ShelfTab>('meat_snack');
  const [showGiftPanel, setShowGiftPanel] = useState(false);

  const callsRemaining = Math.max(0, scenario.askLimit - callsUsed);

  const {
    customerTotal,
    giftCost,
    budgetRemaining,
    totalServings,
    mainCount,
    estimatedFryMinutes,
    overTime,
  } = preview.metrics;

  const isOverBudget = budgetRemaining < 0;
  const isEmpty = totalServings === 0;
  const totalItemCount = orderLines.reduce((sum, l) => sum + l.quantity, 0);
  const totalGiftCount = orderLines
    .filter((l) => l.gifted)
    .reduce((sum, l) => sum + l.quantity, 0);

  const getQty = (itemId: string, gifted = false): number =>
    orderLines.find((l) => l.itemId === itemId && Boolean(l.gifted) === gifted)
      ?.quantity ?? 0;

  // Split 24 items cleanly into 2 full 12-bin showcase shelves (3 cols x 4 rows each!)
  const shelfItems = MENU_ITEMS.filter((item) => {
    if (shelf === 'meat_snack') {
      return item.category === 'main' || item.category === 'snack';
    }
    return (
      item.category === 'vegetable' ||
      item.category === 'sweet' ||
      item.category === 'drink' ||
      item.category === 'set'
    );
  });

  const giftableItems = MENU_ITEMS.filter((item) => item.canGift);

  // Aggregate basket thumbnails for the live visual fry basket
  const basketSummary = Object.values(
    orderLines.reduce<Record<string, { itemId: string; quantity: number }>>(
      (acc, l) => {
        if (l.quantity <= 0) return acc;
        if (!acc[l.itemId]) acc[l.itemId] = { itemId: l.itemId, quantity: 0 };
        acc[l.itemId].quantity += l.quantity;
        return acc;
      },
      {}
    )
  );

  return (
    <>
      {/* Good Pizza, Great Pizza Style Compact Top Prep Bar + Live Visual Fry Basket */}
      <header className="gpgp-top">
        <div className="gpgp-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <button
              type="button"
              className="banner-back-btn"
              style={{ width: 34, height: 34 }}
              onClick={onBack}
              aria-label="返回櫃檯對話"
            >
              ←
            </button>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: '0.88rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {scenario.title}・{effectivePeople}人
              </div>
            </div>
          </div>

          <div className="gpgp-mini-actions">
            <button
              type="button"
              className="gpgp-tool-btn is-phone"
              disabled={callsRemaining <= 0}
              onClick={onOpenCallModal}
            >
              回電 ({callsRemaining})
            </button>
            <button
              type="button"
              className="gpgp-tool-btn is-note"
              onClick={onOpenNotesDrawer}
            >
              便條{askedTopicsCount > 0 ? `(${askedTopicsCount})` : ''}
            </button>
          </div>
        </div>

        {/* Live Visual Fry Basket: see the food you tossed in! */}
        <div className="fry-basket-bar" aria-label="目前炸籃內容">
          {basketSummary.length === 0 ? (
            <span style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.55)' }}>
              炸籃空空的 — 直接點下方鐵盤夾菜進油鍋！
            </span>
          ) : (
            <div className="fry-basket-items">
              {basketSummary.map((entry) => {
                const item = MENU_BY_ID[entry.itemId];
                if (!item) return null;
                return (
                  <button
                    key={entry.itemId}
                    type="button"
                    className="basket-chip"
                    onClick={() => onChangeQuantity(entry.itemId, -1, false)}
                    title={`點一下放回 1 份 ${item.name}`}
                    aria-label={`炸籃內有 ${entry.quantity} 份 ${item.name}，點擊放回 1 份`}
                  >
                    <img src={`./images/trays/${item.id}.jpg`} alt={item.name} />
                    <span className="basket-chip-qty num">×{entry.quantity}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Compact 3-Metric Strip */}
        <div className="gpgp-meters">
          <div className={`gpgp-meter ${isOverBudget ? 'is-danger' : ''}`}>
            <span>{isOverBudget ? '超支' : '剩餘'}</span>
            <strong className="num">
              {isOverBudget
                ? `-$${Math.abs(budgetRemaining)}`
                : `$${budgetRemaining} (${Math.round((budgetRemaining / Math.max(1, effectiveBudget)) * 100)}%)`}
            </strong>
          </div>
          <div className="gpgp-meter" title="葷食主食＋素食主食（百頁／豆干／杏鮑菇）覆蓋人數">
            <span>主食</span>
            <strong className="num">
              {mainCount}/{effectivePeople}
            </strong>
          </div>
          <div className={`gpgp-meter ${overTime ? 'is-danger' : ''}`} title="油鍋同時可炸 3 份">
            <span>炸時</span>
            <strong className="num">
              {estimatedFryMinutes}/{effectiveTimeLimit}分
            </strong>
          </div>
        </div>

        {/* Simple 2-Shelf Switcher (14 meat/snack bins | 10 veg/sweet/set bins) */}
        <nav className="gpgp-shelf-tabs" aria-label="食材展示櫃分層">
          <button
            type="button"
            className={`gpgp-shelf-tab ${shelf === 'meat_snack' ? 'is-active' : ''}`}
            aria-pressed={shelf === 'meat_snack'}
            onClick={() => setShelf('meat_snack')}
          >
            肉類・小點（上層櫃）
          </button>
          <button
            type="button"
            className={`gpgp-shelf-tab ${shelf === 'veg_sweet_set' ? 'is-active' : ''}`}
            aria-pressed={shelf === 'veg_sweet_set'}
            onClick={() => setShelf('veg_sweet_set')}
          >
            蔬菜・甜品・套餐（下層櫃）
          </button>
        </nav>
      </header>

      {/* 3-Column Tight Stainless-Steel Prep Counter */}
      <main className="gpgp-counter">
        {(appliedEvent || isOverBudget || overTime) && (
          <div style={{ marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {appliedEvent && (
              <div className="alert-strip is-info">
                <span>突發狀況：{appliedEvent.summaryText}</span>
              </div>
            )}
            {isOverBudget && (
              <div className="alert-strip is-error" role="status" aria-live="polite">
                <span>超出預算 ${Math.abs(budgetRemaining)}（預算上限 ${effectiveBudget}）</span>
              </div>
            )}
            {!isOverBudget && overTime && (
              <div className="alert-strip is-warn" role="status" aria-live="polite">
                <span>預估炸製時間超出期限（{estimatedFryMinutes}/{effectiveTimeLimit} 分）</span>
              </div>
            )}
          </div>
        )}

        <div className="gpgp-bin-grid">
          {shelfItems.map((item) => (
            <CompactSteelBin
              key={item.id}
              item={item}
              paidQty={getQty(item.id, false)}
              giftQty={getQty(item.id, true)}
              maxStock={stockMap[item.id] ?? item.stock}
              onChangeQuantity={onChangeQuantity}
            />
          ))}
        </div>

        {/* Collapsible Boss Gift Shelf */}
        <section className="gift-panel" style={{ margin: '10px 0 0' }}>
          <button
            type="button"
            className="gift-panel-toggle"
            aria-expanded={showGiftPanel}
            onClick={() => setShowGiftPanel((v) => !v)}
          >
            <span>
              老闆加碼招待（不計預算）
              {totalGiftCount > 0 && `・${totalGiftCount}份 / 成本$${giftCost}`}
            </span>
            <span>{showGiftPanel ? '收起 ▲' : '展開 ▼'}</span>
          </button>

          {showGiftPanel && (
            <div className="gift-panel-list">
              {giftableItems.map((item) => {
                const paidQty = getQty(item.id, false);
                const giftQty = getQty(item.id, true);
                const maxStock = stockMap[item.id] ?? item.stock;
                const stockLeft = Math.max(0, maxStock - paidQty - giftQty);
                const unitCost = Math.round(item.price * GAME_CONFIG.gift.costMultiplier);

                return (
                  <div key={item.id} className="gift-mini-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <strong style={{ fontSize: '0.8rem' }}>{item.name}</strong>
                      <span className="num" style={{ fontSize: '0.7rem', color: 'var(--basil)', fontWeight: 700 }}>
                        成本${unitCost}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span className="num" style={{ fontSize: '0.7rem', color: 'var(--ink-tertiary)' }}>
                        剩 {stockLeft}
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {giftQty > 0 && (
                          <button
                            type="button"
                            className="nav-btn"
                            style={{ minWidth: 30, minHeight: 30 }}
                            onClick={() => onChangeQuantity(item.id, -1, true)}
                            aria-label={`減少招待 ${item.name}`}
                          >
                            −
                          </button>
                        )}
                        {giftQty > 0 && (
                          <span className="num" style={{ fontWeight: 800, fontSize: '0.82rem', minWidth: 16, textAlign: 'center' }}>
                            {giftQty}
                          </span>
                        )}
                        <button
                          type="button"
                          className="gift-chip"
                          disabled={stockLeft <= 0}
                          onClick={() => onChangeQuantity(item.id, 1, true)}
                          aria-label={`招待 1 份 ${item.name}`}
                        >
                          ＋招待
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Serve Button */}
      <footer className="checkout-footer">
        <button
          type="button"
          className={`checkout-bar-btn ${isOverBudget ? 'is-error' : ''}`}
          disabled={isEmpty || isOverBudget}
          onClick={onRequestConfirm}
        >
          {isOverBudget ? (
            <>
              <span>超出預算 ${Math.abs(budgetRemaining)}</span>
              <span className="num">無法出餐</span>
            </>
          ) : isEmpty ? (
            <span style={{ width: '100%', textAlign: 'center' }}>直接點鐵盤把食材夾進炸籃</span>
          ) : (
            <>
              <span className="checkout-count-pill num">{totalItemCount} 份</span>
              <span>起鍋打包出餐</span>
              <span className="num">${customerTotal}</span>
            </>
          )}
        </button>
      </footer>
    </>
  );
};

interface CompactSteelBinProps {
  item: MenuItem;
  paidQty: number;
  giftQty: number;
  maxStock: number;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
}

const CompactSteelBin: React.FC<CompactSteelBinProps> = ({
  item,
  paidQty,
  giftQty,
  maxStock,
  onChangeQuantity,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const stockLeft = Math.max(0, maxStock - paidQty - giftQty);
  const soldOut = maxStock <= 0;

  return (
    <article
      className={`steel-bin ${paidQty > 0 ? 'has-qty' : ''} ${soldOut ? 'is-soldout' : ''}`}
    >
      {paidQty > 0 && (
        <>
          <button
            type="button"
            className="steel-bin-minus"
            onClick={() => onChangeQuantity(item.id, -1, false)}
            aria-label={`放回 1 份 ${item.name}`}
          >
            −
          </button>
          <span className="steel-bin-qty num" aria-live="polite">
            ×{paidQty}
          </span>
        </>
      )}

      <button
        type="button"
        className="steel-bin-tap"
        disabled={soldOut || stockLeft <= 0}
        onClick={() => onChangeQuantity(item.id, 1, false)}
        aria-label={`夾 1 份 ${item.name}（$${item.price}）`}
      >
        {soldOut ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: '#9ba2aa',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="soldout-stamp" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
              完售
            </span>
          </div>
        ) : !imgFailed ? (
          <img
            src={`./images/trays/${item.id}.jpg`}
            alt={item.name}
            className="steel-bin-img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: '#faf3e3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FoodIcon type={item.iconType} size={48} />
          </div>
        )}

        {!soldOut && item.tags.includes('spicy') && paidQty === 0 && (
          <span className="steel-bin-flag">辣</span>
        )}
        {!soldOut && item.tags.includes('seafood') && paidQty === 0 && (
          <span className="steel-bin-flag">海鮮</span>
        )}
        {!soldOut && item.vegetarianMain && paidQty === 0 && (
          <span
            className="steel-bin-flag"
            style={{ background: 'rgba(31, 122, 76, 0.92)' }}
          >
            素主食
          </span>
        )}
        {!soldOut && stockLeft <= 4 && paidQty === 0 && (
          <span className="steel-bin-lowstock num">剩{stockLeft}</span>
        )}

        <div className="steel-bin-label">
          <span className="steel-bin-name">{item.name}</span>
          <span className="steel-bin-price num">
            ${item.price}・{item.fryMinutes}分
          </span>
        </div>
      </button>
    </article>
  );
};
