import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getStore, isDemo } from './data/index.js';
import { PRICES, SETTINGS } from './data/seed.js';

// Load something from the store. Re-runs when the demo data changes.
export function useData(fn, deps = []) {
  const [s, setS] = useState({ loading: true, data: null, error: null });
  const [tick, setTick] = useState(0);
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => {
    let on = true; let un = () => {};
    getStore().then((st) => { un = st.subscribe(() => on && setTick((x) => x + 1)); return ref.current(st); })
      .then((data) => on && setS({ loading: false, data, error: null }))
      .catch((error) => { console.error(error); on && setS({ loading: false, data: null, error }); });
    return () => { on = false; un(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return s;
}
export const useStoreRef = () => { const [st, setSt] = useState(null); useEffect(() => { getStore().then(setSt); }, []); return st; };

const CfgCtx = createContext({ prices: PRICES, settings: SETTINGS });
export function ConfigProvider({ children }) {
  const { data } = useData((st) => st.getConfig(), []);
  const v = { prices: { ...PRICES, ...(data?.prices || {}) }, settings: { ...SETTINGS, ...(data?.settings || {}) }, loaded: !!data };
  return <CfgCtx.Provider value={v}>{children}</CfgCtx.Provider>;
}
export const useConfig = () => useContext(CfgCtx);

// ---- cart ----
const CartCtx = createContext(null);
const CKEY = 'portfolio-cart-v1';
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(CKEY)) || []; } catch { return []; } });
  useEffect(() => { try { localStorage.setItem(CKEY, JSON.stringify(items)); } catch { /* ignore */ } }, [items]);
  const add = useCallback((it) => setItems((cur) => {
    const i = cur.findIndex((x) => x.artId === it.artId && x.sizeId === it.sizeId && (x.note || '') === (it.note || ''));
    if (i >= 0) return cur.map((x, j) => (j === i ? { ...x, qty: Math.min(50, x.qty + it.qty) } : x));
    return [...cur, it];
  }), []);
  const setQty = useCallback((i, q) => setItems((c) => c.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Math.min(50, q)) } : x))), []);
  const remove = useCallback((i) => setItems((c) => c.filter((_, j) => j !== i)), []);
  const clear = useCallback(() => setItems([]), []);
  const count = items.reduce((a, x) => a + x.qty, 0);
  const total = items.reduce((a, x) => a + x.qty * x.price, 0);
  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, total }}>{children}</CartCtx.Provider>;
}
export const useCart = () => useContext(CartCtx);

export const useWidth = () => {
  const [w, setW] = useState(typeof window === 'undefined' ? 1200 : window.innerWidth);
  useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return w;
};
export const useHeight = () => {
  const [h, setH] = useState(typeof window === 'undefined' ? 800 : window.innerHeight);
  useEffect(() => { const f = () => setH(window.innerHeight); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return h;
};
export { isDemo };
// price of one print size for one artwork (an artwork can override a size)
export const printPrice = (art, size) => (art?.prices && art.prices[size.id] != null && art.prices[size.id] !== '' ? Number(art.prices[size.id]) : size.price);
// area (cm2) of a print size from its dims text such as "21×30 cm"; custom sizes: width x height
export const sizeArea = (size) => { const m = String(size?.dims?.en || size?.dims?.ar || '').match(/(\d+(?:\.\d+)?)\s*[×xX]\s*(\d+(?:\.\d+)?)/); return m ? Number(m[1]) * Number(m[2]) : 0; };
export const TEXT_FROM = 600; // a sentence can be added to the print from A4 (21x30 = 630 cm2) and bigger
export const CUSTOM_MIN = 5; export const CUSTOM_MAX = 200; // cm
// price estimate of a custom size (rounded to 5), confirmed with the customer afterwards
export const customPrice = (prices, w, h) => { const c = prices.custom || { perCm2: 0.05, min: 30 }; return Math.max(Number(c.min) || 0, Math.round((w * h * (Number(c.perCm2) || 0)) / 5) * 5); };
export const fromPrice = (art, sizes) => Math.min(...sizes.map((s) => printPrice(art, s)));
// extra-person and background fees of one portrait package. Prices saved earlier had one fee for all packages.
// The full body package always includes the painted background.
export const portraitFees = (P, pkg) => {
  const pick = (v, old) => Number(v ?? old) || 0;
  return { person: pick(P.fees?.[pkg]?.person, P.person), background: pkg === 'full' ? 0 : pick(P.fees?.[pkg]?.background, P.background) };
};
