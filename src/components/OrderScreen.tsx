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

type FilterTab = 'all' | 'selected' | 'main' | 'snack' | 'vegetable' | 'sweet' | 'set';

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

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'main', label: '主食肉類' },
  { id: 'snack', label: '小點豆類' },
  { id: 'vegetable', label: '蔬菜炸物' },
  { id: 'sweet', label: '甜點飲料' },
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
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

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
    avgSatiety,
  } = preview.metrics;

  const isOverBudget = budgetRemaining < 0;
  const isEmpty = totalServings === 0;
  const totalItemCount = orderLines.reduce((sum, l) => sum + l.quantity, 0);

  const getQty = (itemId: string, gifted = false): number =>
    orderLines.find((l) => l.itemId === itemId && Boolean(l.gifted) === gifted)
      ?.quantity ?? 0;

  const selectedItemCount = MENU_ITEMS.filter(
    (item) => getQty(item.id, false) + getQty(item.id, true) > 0
  ).length;

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'selected') {
      return getQty(item.id, false) + getQty(item.id, true) > 0;
    }
    if (activeTab === 'sweet') {
      return item.category === 'sweet' || item.category === 'drink';
    }
    return item.category === activeTab;
  });

  return (
    <>
      {/* Sticky Uber Eats / foodpanda Style Order Header */}
      <header className="order-header">
        <div className="order-header-top">
          <button type="button" className="nav-btn" onClick={onBack} aria-label="返回接單頁">
            ←
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: '0.94rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {scenario.title}・{effectivePeople}人單
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)' }} className="num">
              預估飽足 {avgSatiety} ｜ 炸製 {estimatedFryMinutes}/{effectiveTimeLimit} 分
              {giftCost > 0 && ` ｜ 招待成本 $${giftCost}`}
            </div>
          </div>
        </div>

        {/* 3 Factual Core Metrics (no nagging hints) */}
        <div className="order-stats-row">
          <div className={`stat-chip ${isOverBudget ? 'is-danger' : ''}`}>
            <span className="stat-label">{isOverBudget ? '超出預算' : '剩餘預算'}</span>
            <span className="stat-value num">
              {isOverBudget ? `-$${Math.abs(budgetRemaining)}` : `$${budgetRemaining}`}
            </span>
          </div>
          <div className="stat-chip">
            <span className="stat-label">主食覆蓋</span>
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

        {/* Quick Actions: Call & Coworkers */}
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
            同事名單 ({revealedCount}/{effectiveCoworkers.length})
          </button>
        </div>

        {/* Category Filter Tabs */}
        <nav className="category-bar" aria-label="餐點分類">
          <button
            type="button"
            className={`cat-pill is-cart ${activeTab === 'selected' ? 'is-active' : ''}`}
            aria-pressed={activeTab === 'selected'}
            onClick={() => setActiveTab('selected')}
          >
            已點 ({selectedItemCount})
          </button>
          {FILTER_TABS.map((tab) => (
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
                <span>預估炸製時間已超出取餐期限（{estimatedFryMinutes}/{effectiveTimeLimit} 分）</span>
              </div>
            )}
          </div>
        )}

        {/* Uber Eats / foodpanda Style Menu List */}
        <div className="menu-list" style={{ marginTop: 8 }}>
          {filteredItems.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--ink-secondary)', padding: '36px 16px' }}>
              <p style={{ margin: '0 0 10px', fontSize: '0.9rem' }}>目前還沒選任何品項</p>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setActiveTab('all')}
              >
                看全部菜單
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <FoodMenuRow
                key={item.id}
                item={item}
                paidQty={getQty(item.id, false)}
                giftQty={getQty(item.id, true)}
                maxStock={stockMap[item.id] ?? item.stock}
                onChangeQuantity={onChangeQuantity}
              />
            ))
          )}
        </div>
      </main>

      {/* Uber Eats / foodpanda Sticky Checkout Bar */}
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
              <span className="num">無法送出</span>
            </>
          ) : isEmpty ? (
            <span style={{ width: '100%', textAlign: 'center' }}>請先點選餐點</span>
          ) : (
            <>
              <span className="checkout-count-pill num">{totalItemCount}</span>
              <span>查看訂單並出餐</span>
              <span className="num">${customerTotal}</span>
            </>
          )}
        </button>
      </footer>
    </>
  );
};

interface FoodMenuRowProps {
  item: MenuItem;
  paidQty: number;
  giftQty: number;
  maxStock: number;
  onChangeQuantity: (itemId: string, delta: number, gifted?: boolean) => void;
}

const FoodMenuRow: React.FC<FoodMenuRowProps> = ({
  item,
  paidQty,
  giftQty,
  maxStock,
  onChangeQuantity,
}) => {
  const totalUsed = paidQty + giftQty;
  const stockLeft = Math.max(0, maxStock - totalUsed);
  const soldOut = maxStock <= 0;
  const giftUnitCost = Math.round(item.price * GAME_CONFIG.gift.costMultiplier);

  return (
    <article
      className={`food-row ${totalUsed > 0 ? 'has-qty' : ''} ${soldOut ? 'is-soldout' : ''}`}
    >
      <div className="food-row-left">
        <h3 className="food-title">
          <span>{item.name}</span>
          {item.tags.includes('spicy') && <span className="tag tag-red">辣</span>}
          {item.tags.includes('seafood') && <span className="tag tag-red">海鮮</span>}
          {soldOut && <span className="tag tag-muted">售完</span>}
        </h3>
        <p className="food-desc">{item.description}</p>
        <div className="food-price-row">
          <span className="food-price num">${item.price}</span>
          <span className="food-meta num">
            {item.servings === 1 ? '1人份' : `${item.servings}人分`}・{item.fryMinutes}分
            {!soldOut && `・剩${stockLeft}`}
          </span>
        </div>

        {/* Optional Boss Gift action (compact, unobtrusive) */}
        {item.canGift && !soldOut && (
          <div className="food-gift-row">
            <button
              type="button"
              className="gift-chip"
              disabled={stockLeft <= 0}
              onClick={() => onChangeQuantity(item.id, 1, true)}
              aria-label={`招待 1 份${item.name}`}
            >
              招待 +1（成本${giftUnitCost}）
            </button>
            {giftQty > 0 && (
              <button
                type="button"
                className="nav-btn"
                style={{ minWidth: 34, minHeight: 32, fontSize: '0.75rem' }}
                onClick={() => onChangeQuantity(item.id, -1, true)}
                aria-label={`減少 1 份招待${item.name}`}
              >
                已招待 {giftQty} −
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right thumbnail + floating Uber Eats / foodpanda stepper */}
      <div className="food-row-right">
        <div className="food-thumb">
          <FoodIcon type={item.iconType} size={56} />
        </div>
        {paidQty === 0 ? (
          <button
            type="button"
            className="ue-add-btn"
            disabled={soldOut || stockLeft <= 0}
            onClick={() => onChangeQuantity(item.id, 1, false)}
            aria-label={`增加 ${item.name}`}
          >
            ＋
          </button>
        ) : (
          <div className="ue-stepper" role="group" aria-label={`${item.name} 數量`}>
            <button
              type="button"
              className="ue-step-btn"
              onClick={() => onChangeQuantity(item.id, -1, false)}
              aria-label={`減少 ${item.name}`}
            >
              −
            </button>
            <span className="ue-step-val num" aria-live="polite">
              {paidQty}
            </span>
            <button
              type="button"
              className="ue-step-btn"
              disabled={stockLeft <= 0}
              onClick={() => onChangeQuantity(item.id, 1, false)}
              aria-label={`增加 ${item.name}`}
            >
              ＋
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
