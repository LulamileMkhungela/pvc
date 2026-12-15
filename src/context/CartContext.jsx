import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'pvc_cart_v1';
const SAVED_KEY = 'pvc_saved_v1';

function loadInitial(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

function lineId(item) {
  return [item.productId, item.size || '-', item.variant || '-'].join('__');
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const id = lineId(action.item);
      const existing = state.find(i => i.lineId === id);
      if (existing) {
        return state.map(i => i.lineId === id ? { ...i, qty: Math.min(99, i.qty + (action.item.qty || 1)) } : i);
      }
      return [...state, { ...action.item, qty: action.item.qty || 1, lineId: id }];
    }
    case 'UPDATE_QTY':
      return state.map(i => i.lineId === action.lineId ? { ...i, qty: Math.max(1, Math.min(99, action.qty)) } : i);
    case 'REMOVE':
      return state.filter(i => i.lineId !== action.lineId);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

function savedReducer(state, action) {
  switch (action.type) {
    case 'SAVE': {
      const id = lineId(action.item);
      if (state.find(i => i.lineId === id)) return state;
      const { qty, ...rest } = action.item;
      return [...state, { ...rest, lineId: id }];
    }
    case 'REMOVE':
      return state.filter(i => i.lineId !== action.lineId);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, () => loadInitial(STORAGE_KEY));
  const [saved, dispatchSaved] = useReducer(savedReducer, undefined, () => loadInitial(SAVED_KEY));

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);
  useEffect(() => {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch { /* ignore */ }
  }, [saved]);

  const api = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotalCents = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
    return {
      items,
      saved,
      count,
      subtotalCents,
      addItem: (item) => dispatch({ type: 'ADD', item }),
      updateQty: (lineIdVal, qty) => dispatch({ type: 'UPDATE_QTY', lineId: lineIdVal, qty }),
      removeItem: (lineIdVal) => dispatch({ type: 'REMOVE', lineId: lineIdVal }),
      clear: () => dispatch({ type: 'CLEAR' }),
      saveForLater: (item) => {
        dispatchSaved({ type: 'SAVE', item });
        // remove from cart if it was there
        dispatch({ type: 'REMOVE', lineId: lineId(item) });
      },
      removeSaved: (lineIdVal) => dispatchSaved({ type: 'REMOVE', lineId: lineIdVal }),
      moveSavedToCart: (item) => {
        dispatch({ type: 'ADD', item: { ...item, qty: 1 } });
        dispatchSaved({ type: 'REMOVE', lineId: item.lineId || lineId(item) });
      },
    };
  }, [items, saved]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
