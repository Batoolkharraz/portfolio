// Demo store: everything lives in this browser (localStorage). Used when no Firebase config is set.
import { ARTWORKS, STORIES, GAMES, WORKS, PRICES, SETTINGS, SAMPLE_ORDERS } from './seed.js';

const KEY = 'portfolio-demo-v1';
const listeners = new Set();
let mem = null;
function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY)); } catch { mem = null; }
  if (!mem) {
    mem = {
      artworks: ARTWORKS, stories: STORIES, games: GAMES, works: WORKS, orders: SAMPLE_ORDERS, requests: [],
      config: { prices: PRICES, settings: SETTINGS },
    };
    save();
  }
  return mem;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* storage full: keep in memory */ } listeners.forEach((f) => f()); }
const uid = () => Math.random().toString(36).slice(2, 10);
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);
const code = (p) => p + '-' + String(Math.floor(100000 + Math.random() * 900000));

function coll(name) {
  return {
    async list() { return [...load()[name]].sort(byOrder); },
    async get(id) { return load()[name].find((x) => x.id === id) || null; },
    async save(item) {
      const d = load(); const it = { ...item, id: item.id || uid() };
      const i = d[name].findIndex((x) => x.id === it.id);
      if (i >= 0) d[name][i] = it; else d[name].push({ order: d[name].length + 1, createdAt: Date.now(), ...it });
      save(); return it.id;
    },
    async remove(id) { const d = load(); d[name] = d[name].filter((x) => x.id !== id); save(); },
  };
}

export const demo = {
  mode: 'demo',
  artworks: coll('artworks'), stories: coll('stories'), games: coll('games'), works: coll('works'),
  async getConfig() { return load().config; },
  async saveConfig(patch) { const d = load(); d.config = { ...d.config, ...patch }; save(); },
  async createOrder(o) {
    const d = load(); const c = code('BK');
    const rec = { ...o, id: c, code: c, status: 'new', paymentStatus: 'unpaid', createdAt: Date.now() };
    d.orders.unshift(rec); save(); return c;
  },
  async createRequest(r) {
    const d = load(); const c = code('RQ');
    d.requests.unshift({ ...r, id: c, code: c, status: 'new', createdAt: Date.now() }); save(); return c;
  },
  async trackCode(c) {
    const d = load(); const x = [...d.orders, ...d.requests].find((o) => o.code === c.trim().toUpperCase());
    return x ? { code: x.code, kind: x.kind || x.type, status: x.status, createdAt: x.createdAt, total: x.total } : null;
  },
  orders: { async list() { return [...load().orders].sort((a, b) => b.createdAt - a.createdAt); }, async update(id, patch) { const d = load(); d.orders = d.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)); save(); } },
  requests: { async list() { return [...load().requests].sort((a, b) => b.createdAt - a.createdAt); }, async update(id, patch) { const d = load(); d.requests = d.requests.map((o) => (o.id === id ? { ...o, ...patch } : o)); save(); } },
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  auth: {
    user: null, cbs: new Set(),
    async login(email, pw) { if (!email || !pw) throw new Error('missing'); this.user = { email }; try { sessionStorage.setItem('demo-admin', email); } catch { /* blocked */ } this.cbs.forEach((f) => f(this.user)); },
    async logout() { this.user = null; try { sessionStorage.removeItem('demo-admin'); } catch { /* blocked */ } this.cbs.forEach((f) => f(null)); },
    onChange(f) { this.cbs.add(f); let e = null; try { e = sessionStorage.getItem('demo-admin'); } catch { /* blocked */ } this.user = e ? { email: e } : null; f(this.user); return () => this.cbs.delete(f); },
  },
  async resetDemo() { try { localStorage.removeItem(KEY); } catch { /* blocked */ } mem = null; load(); listeners.forEach((f) => f()); },
};
