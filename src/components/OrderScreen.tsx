import React, { useState } from 'react';
import { GAME_CONFIG } from '../data/config';
import { MENU_ITEMS } from '../data/menu';
import type {
  AppliedEventEffect,
  Coworker,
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
  effectiveCoworkers: Coworker[];
  stockMap: Record<string, number>;
  orderLines: OrderLine[];
  callsUsed: number;
  appliedEvent: AppliedEventEffect | null;
  preview: ScoreBreakdown;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
  onOpenCallModal: () => void;
  onOpenCoworkerDrawer: () => void;
  onRequestConfirm: () => void;
  onBack: () => void;
}

const SIMPLE_TABS: { id: FilterTab; label: string }[] = [
  { id: 'main', label: '主食肉類' },
  { id: 'snack', label: '小點豆類' },
  { id: 'veg_sweet', label: '蔬菜甜點' },
  { id: 'set', label: '套餐' },
];

export const OrderScreen: React.FC<OrderScreenProps> = ({
  scenario,
  effectiveBudget,
  effectivePeople,
  effectiveTimeLimit,
  effectiveCoworkers,
  stockMap,
  orderLines,
  callsUsed,
  appliedEvent,
  preview,
  onChangeQuantity,
  onOpenCallModal,
  onOpenCoworkerDrawer,
  onRequestConfirm,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('main');
  const [showGiftPanel, setShowGiftPanel] = useState(false);

  const callsRemaining = Math.max(0, scenario.askLimit - callsUsed);
  const revealedCount = effectiveCoworkers.filter((c) => c.revealed).length;
  const allRevealed = revealedCount === effectiveCoworkers.length;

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
      {/* Illustrated Stall Counter Banner (scrolls naturally) */}
      <div className="stall-banner-mini">
        <img src="./images/stall-hero.jpg" alt="鹹酥雞攤位" />
        <div className="stall-banner-mini-overlay">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="banner-back-btn"
              onClick={onBack}
              aria-label="返回接單頁"
            >
              ←
            </button>
            <span
              className="num"
              style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                background: 'rgba(24, 18, 13, 0.68)',
              }}
            >
              油鍋炸製 {estimatedFryMinutes}/{effectiveTimeLimit} 分
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h1 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900 }}>
              {scenario.title}・{effectivePeople} 人單
            </h1>
            <span className="num" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
              預算 ${effectiveBudget}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Sticky Boss HUD + Simplified 4 Tabs */}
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

        <div className="order-actions-row">
          <button
            type="button"
            className={`action-pill ${callsRemaining > 0 && !allRevealed ? 'is-accent' : ''}`}
            disabled={callsRemaining <= 0 || allRevealed}
            onClick={onOpenCallModal}
          >
            回電確認 ({callsRemaining}/{scenario.askLimit})
          </button>
          <button
            type="button"
            className="action-pill"
            onClick={onOpenCoworkerDrawer}
          >
            客人名單 ({revealedCount}/{effectiveCoworkers.length})
          </button>
        </div>

        <nav className="category-bar" aria-label="攤位食材分類">
          {SIMPLE_TABS.map((tab) => (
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
              已夾 ({selectedItemCount})
            </button>
          )}
        </nav>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Event or Critical Over-budget / Over-time alerts only */}
        {(appliedEvent || isOverBudget || overTime) && (
          <div style={{ padding: '10px 12px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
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

        {/* 2-Column Visual Stall Display Trays */}
        <div className="stall-grid">
          {filteredItems.map((item) => (
            <StallTrayCard
              key={item.id}
              item={item}
              paidQty={getQty(item.id, false)}
              giftQty={getQty(item.id, true)}
              maxStock={stockMap[item.id] ?? item.stock}
              onChangeQuantity={onChangeQuantity}
            />
          ))}
        </div>

        {/* Dedicated, Collapsible Boss Gift Panel (keeps main grid ultra-clean!) */}
        <section className="gift-panel">
          <button
            type="button"
            className="gift-panel-toggle"
            aria-expanded={showGiftPanel}
            onClick={() => setShowGiftPanel((v) => !v)}
          >
            <span>
              老闆招待區（不計入客人預算）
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
            <span style={{ width: '100%', textAlign: 'center' }}>點選上方食材夾進炸籃</span>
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

interface StallTrayCardProps {
  item: MenuItem;
  paidQty: number;
  giftQty: number;
  maxStock: number;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
}

const StallTrayCard: React.FC<StallTrayCardProps> = ({
  item,
  paidQty,
  giftQty,
  maxStock,
  onChangeQuantity,
}) => {
  const stockLeft = Math.max(0, maxStock - paidQty - giftQty);
  const soldOut = maxStock <= 0;

  return (
    <article
      className={`tray-card ${paidQty > 0 ? 'has-qty' : ''} ${soldOut ? 'is-soldout' : ''}`}
    >
      <div className="tray-top-badges">
        <div style={{ display: 'flex', gap: 3 }}>
          {item.tags.includes('spicy') && <span className="tag tag-red">辣</span>}
          {item.tags.includes('seafood') && <span className="tag tag-red">海鮮</span>}
        </div>
        <span className="num" style={{ fontSize: '0.7rem', color: stockLeft <= 2 ? 'var(--brand)' : 'var(--ink-tertiary)', fontWeight: 700 }}>
          {soldOut ? '售完' : `剩${stockLeft}`}
        </span>
      </div>

      <div className="tray-visual">
        <FoodIcon type={item.iconType} size={52} />
      </div>

      <h3 className="tray-name">{item.name}</h3>

      <div className="tray-sub">
        <span className="tray-price num">${item.price}</span>
        <span className="tray-meta num">
          {item.servings === 1 ? '1人份' : `${item.servings}人分`}・{item.fryMinutes}分
        </span>
      </div>

      {paidQty === 0 ? (
        <button
          type="button"
          className="tray-add-btn"
          disabled={soldOut || stockLeft <= 0}
          onClick={() => onChangeQuantity(item.id, 1, false)}
          aria-label={`夾一份 ${item.name}`}
        >
          ＋ 夾一份
        </button>
      ) : (
        <div className="tray-stepper" role="group" aria-label={`${item.name} 數量`}>
          <button
            type="button"
            className="tray-step-btn"
            onClick={() => onChangeQuantity(item.id, -1, false)}
            aria-label={`減少 ${item.name}`}
          >
            −
          </button>
          <span className="tray-step-val num" aria-live="polite">
            {paidQty}
          </span>
          <button
            type="button"
            className="tray-step-btn"
            disabled={stockLeft <= 0}
            onClick={() => onChangeQuantity(item.id, 1, false)}
            aria-label={`增加 ${item.name}`}
          >
            ＋
          </button>
        </div>
      )}
    </article>
  );
};
