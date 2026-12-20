import React, { useState } from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_ITEMS } from '../data/menu';
import type {
  AppliedEventEffect,
  MenuItem,
  OrderLine,
  Scenario,
  ScoreBreakdown,
} from '../types/game';
import { FoodIcon } from './Icons';

type FilterTab = 'main' | 'snack' | 'veg_sweet' | 'set' | 'selected';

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

const RACK_TABS: { id: FilterTab; label: string }[] = [
  { id: 'main', label: '肉類主食架' },
  { id: 'snack', label: '小點豆類架' },
  { id: 'veg_sweet', label: '蔬菜甜品架' },
  { id: 'set', label: '套餐' },
];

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
  const [activeTab, setActiveTab] = useState<FilterTab>('main');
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

  const selectedItemCount = MENU_ITEMS.filter(
    (item) => getQty(item.id, false) + getQty(item.id, true) > 0
  ).length;

  const giftableItems = MENU_ITEMS.filter((item) => item.canGift);

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (activeTab === 'selected') {
      return getQty(item.id, false) + getQty(item.id, true) > 0;
    }
    if (activeTab === 'veg_sweet') {
      return (
        item.category === 'vegetable' ||
        item.category === 'sweet' ||
        item.category === 'drink'
      );
    }
    return item.category === activeTab;
  });

  return (
    <>
      {/* Interactive Taiwanese Fried Chicken Stall Stage (Phone, Sticky Note, Fry Basket) */}
      <section className="stall-stage" aria-label="鹹酥雞攤位檯面">
        <img
          src="./images/stall-hero.jpg"
          alt="巷口黃金炸物攤"
          className="stall-stage-bg"
        />
        <div className="stall-stage-overlay">
          <div className="stall-stage-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <button
                type="button"
                className="banner-back-btn"
                onClick={onBack}
                aria-label="返回接單頁"
              >
                ←
              </button>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: '0.96rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {scenario.title}・{effectivePeople} 人單
                </div>
                <div className="num" style={{ fontSize: '0.72rem', opacity: 0.9 }}>
                  預算 ${effectiveBudget} ｜ 炸時 {estimatedFryMinutes}/{effectiveTimeLimit} 分
                </div>
              </div>
            </div>
          </div>

          {/* 3 Interactive Diegetic Stall Props on the Counter */}
          <div className="stall-props-row">
            <button
              type="button"
              className="stall-prop-btn stall-prop-phone"
              disabled={callsRemaining <= 0}
              onClick={onOpenCallModal}
            >
              <span>攤位電話</span>
              <span className="num" style={{ fontSize: '0.7rem', opacity: 0.85 }}>
                回電 ({callsRemaining}/{scenario.askLimit})
              </span>
            </button>

            <button
              type="button"
              className="stall-prop-btn stall-prop-note"
              onClick={onOpenNotesDrawer}
            >
              <span>訂單便條</span>
              <span className="num" style={{ fontSize: '0.7rem', opacity: 0.85 }}>
                {askedTopicsCount > 0 ? `已記 ${askedTopicsCount} 項` : '查看備註'}
              </span>
            </button>

            <button
              type="button"
              className={`stall-prop-btn stall-prop-basket ${isEmpty ? 'is-empty' : ''}`}
              disabled={isEmpty || isOverBudget}
              onClick={onRequestConfirm}
            >
              <span>{isOverBudget ? '超支了' : '油鍋炸籃'}</span>
              <span className="num" style={{ fontSize: '0.72rem' }}>
                {isEmpty ? '空籃' : `${totalItemCount}件・$${customerTotal}`}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Sticky Compact Counter Meter + Rack Shelf Tabs */}
      <header className="order-header">
        <div className="order-stats-row" style={{ paddingTop: 8 }}>
          <div className={`stat-chip ${isOverBudget ? 'is-danger' : ''}`}>
            <span className="stat-label">{isOverBudget ? '超出預算' : '剩餘預算'}</span>
            <span className="stat-value num">
              {isOverBudget ? `-$${Math.abs(budgetRemaining)}` : `$${budgetRemaining}`}
            </span>
          </div>
          <div className="stat-chip">
            <span className="stat-label">主食份數</span>
            <span className="stat-value num">
              {mainCount} / {effectivePeople}
            </span>
          </div>
          <div className={`stat-chip ${overTime ? 'is-danger' : ''}`}>
            <span className="stat-label">總份數 / 期限</span>
            <span className="stat-value num">
              {totalServings}份・{effectiveTimeLimit}分
            </span>
          </div>
        </div>

        <nav className="category-bar" aria-label="攤位食材層架">
          {RACK_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`cat-pill ${activeTab === tab.id ? 'is-active' : ''}`}
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
          {selectedItemCount > 0 && (
            <button
              type="button"
              className={`cat-pill is-cart ${activeTab === 'selected' ? 'is-active' : ''}`}
              aria-pressed={activeTab === 'selected'}
              onClick={() => setActiveTab('selected')}
            >
              炸籃 ({selectedItemCount})
            </button>
          )}
        </nav>
      </header>

      {/* Brushed Stainless-Steel Display Rack */}
      <main className="steel-rack-bg">
        {(appliedEvent || isOverBudget || overTime) && (
          <div style={{ marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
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

        <div
          style={{
            fontSize: '0.74rem',
            color: 'rgba(255, 245, 232, 0.72)',
            marginBottom: 8,
            padding: '0 2px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>直接點鐵盤上的食物夾進炸籃</span>
          <span>點左上「−」可放回</span>
        </div>

        {/* 2-Column Stainless-Steel Food Trays */}
        <div className="steel-grid">
          {filteredItems.map((item) => (
            <StainlessSteelTray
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
        <section className="gift-panel" style={{ margin: '12px 0 0' }}>
          <button
            type="button"
            className="gift-panel-toggle"
            aria-expanded={showGiftPanel}
            onClick={() => setShowGiftPanel((v) => !v)}
          >
            <span>
              老闆加碼招待（不計入客人預算）
              {totalGiftCount > 0 && `・已招待 ${totalGiftCount} 份 / 成本 $${giftCost}`}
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
                      <strong style={{ fontSize: '0.82rem' }}>{item.name}</strong>
                      <span className="num" style={{ fontSize: '0.72rem', color: 'var(--basil)', fontWeight: 700 }}>
                        成本${unitCost}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span className="num" style={{ fontSize: '0.72rem', color: 'var(--ink-tertiary)' }}>
                        剩 {stockLeft}
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {giftQty > 0 && (
                          <button
                            type="button"
                            className="nav-btn"
                            style={{ minWidth: 32, minHeight: 32 }}
                            onClick={() => onChangeQuantity(item.id, -1, true)}
                            aria-label={`減少招待 ${item.name}`}
                          >
                            −
                          </button>
                        )}
                        {giftQty > 0 && (
                          <span className="num" style={{ fontWeight: 800, fontSize: '0.84rem', minWidth: 16, textAlign: 'center' }}>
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

      {/* Sticky Bottom Checkout Bar */}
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
              <span className="checkout-count-pill num">{totalItemCount}</span>
              <span>確認這籃並出餐</span>
              <span className="num">${customerTotal}</span>
            </>
          )}
        </button>
      </footer>
    </>
  );
};

interface StainlessSteelTrayProps {
  item: MenuItem;
  paidQty: number;
  giftQty: number;
  maxStock: number;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
}

const StainlessSteelTray: React.FC<StainlessSteelTrayProps> = ({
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
      className={`steel-tray ${paidQty > 0 ? 'has-qty' : ''} ${soldOut ? 'is-soldout' : ''}`}
    >
      {/* Floating remove button & quantity badge */}
      {paidQty > 0 && (
        <>
          <button
            type="button"
            className="steel-minus-btn"
            onClick={() => onChangeQuantity(item.id, -1, false)}
            aria-label={`減少 1 份 ${item.name}`}
          >
            −
          </button>
          <span className="steel-qty-badge num" aria-live="polite">
            ×{paidQty}
          </span>
        </>
      )}

      <div className="steel-tray-pan">
        <div className="steel-tray-meta-row">
          <div style={{ display: 'flex', gap: 3 }}>
            {item.tags.includes('spicy') && <span className="tag tag-red">辣</span>}
            {item.tags.includes('seafood') && <span className="tag tag-red">海鮮</span>}
          </div>
          <span
            className="num"
            style={{
              fontWeight: 700,
              color: stockLeft <= 2 ? 'var(--brand)' : 'var(--ink-secondary)',
            }}
          >
            {soldOut ? '完售' : `剩${stockLeft}`}
          </span>
        </div>

        {/* Tap directly on the food inside the steel tray to add +1 */}
        <button
          type="button"
          className="steel-tray-tap"
          disabled={soldOut || stockLeft <= 0}
          onClick={() => onChangeQuantity(item.id, 1, false)}
          aria-label={`夾 1 份 ${item.name}（$${item.price}）`}
        >
          {soldOut ? (
            <div
              style={{
                width: '100%',
                height: 92,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="soldout-stamp">今日完售</span>
            </div>
          ) : !imgFailed ? (
            <img
              src={`./images/trays/${item.id}.jpg`}
              alt={item.name}
              onError={() => setImgFailed(true)}
              style={{
                width: '100%',
                height: 96,
                objectFit: 'cover',
                borderRadius: 7,
                display: 'block',
                border: '1px solid rgba(35, 27, 20, 0.14)',
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: 96,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FoodIcon type={item.iconType} size={62} />
            </div>
          )}

          <h3 className="steel-tray-name">{item.name}</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="steel-tray-price num">${item.price}</span>
            <span className="num" style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>
              {item.servings === 1 ? '1人份' : `${item.servings}人分`}・{item.fryMinutes}分
            </span>
          </div>
        </button>
      </div>
    </article>
  );
};
