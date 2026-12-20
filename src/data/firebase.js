// Real store: Firebase Spark plan (Auth + Firestore). Loaded only when the VITE_FIREBASE_* variables are set.
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, deleteDoc, addDoc, query, orderBy, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ARTWORKS, STORIES, GAMES, WORKS, PRICES, SETTINGS } from './seed.js';

const env = import.meta.env;
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID, messagingSenderId: env.VITE_FIREBASE_SENDER_ID,
});
const db = getFirestore(app);
const auth = getAuth(app);
const code = (p) => p + '-' + String(Math.floor(100000 + Math.random() * 900000));
const listeners = new Set();
const notify = () => listeners.forEach((f) => f());
const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));

function coll(name) {
  const c = collection(db, name);
  return {
    async list() { const s = await getDocs(query(c, orderBy('order', 'asc'))); return s.docs.map((d) => ({ ...d.data(), id: d.id })); },
    async get(id) { const s = await getDoc(doc(c, id)); return s.exists() ? { ...s.data(), id: s.id } : null; },
    async save(item) {
      const id = item.id || doc(c).id; const { id: _x, ...rest } = item;
      await setDoc(doc(c, id), clean({ order: Date.now() / 1000 | 0, createdAt: Date.now(), ...rest }), { merge: true }); notify(); return id;
    },
    async remove(id) { await deleteDoc(doc(c, id)); notify(); },
  };
}
const adminList = (name) => ({
  async list() { const s = await getDocs(query(collection(db, name), orderBy('createdAt', 'desc'))); return s.docs.map((d) => ({ ...d.data(), id: d.id })); },
  async update(id, patch) {
    await updateDoc(doc(db, name, id), clean(patch));
    if (patch.status) { const d = await getDoc(doc(db, name, id)); const c = d.data()?.code; if (c) await setDoc(doc(db, 'orderStatus', c), { status: patch.status, updatedAt: Date.now() }, { merge: true }); }
    notify();
  },
});

export const fb = {
  mode: 'firebase',
  artworks: coll('artworks'), stories: coll('stories'), games: coll('games'), works: coll('works'),
  async getConfig() {
    const [p, s] = await Promise.all([getDoc(doc(db, 'config', 'prices')), getDoc(doc(db, 'config', 'settings'))]);
    return { prices: p.exists() ? p.data() : PRICES, settings: s.exists() ? s.data() : SETTINGS };
  },
  async saveConfig(patch) { for (const [k, v] of Object.entries(patch)) await setDoc(doc(db, 'config', k), clean(v)); notify(); },
  async createOrder(o) {
    const c = code('BK');
    await setDoc(doc(db, 'orders', c), clean({ ...o, code: c, status: 'new', paymentStatus: 'unpaid', createdAt: Date.now() }));
    await setDoc(doc(db, 'orderStatus', c), { code: c, kind: o.kind, status: 'new', createdAt: Date.now() });
    return c;
  },
  async createRequest(r) {
    const c = code('RQ');
    await setDoc(doc(db, 'requests', c), clean({ ...r, code: c, status: 'new', createdAt: Date.now() }));
    await setDoc(doc(db, 'orderStatus', c), { code: c, kind: r.type, status: 'new', createdAt: Date.now() });
    return c;
  },
  async trackCode(c) { const s = await getDoc(doc(db, 'orderStatus', c.trim().toUpperCase())); return s.exists() ? s.data() : null; },
  orders: adminList('orders'), requests: adminList('requests'),
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  auth: {
    login: (e, p) => signInWithEmailAndPassword(auth, e, p).then(() => {}), logout: () => signOut(auth),
    onChange: (f) => onAuthStateChanged(auth, (u) => f(u ? { email: u.email } : null)),
  },
  // Adds the default drawings, stories, games and prices that are missing. It never overwrites anything you already have or edited.
  async seedDefaults() {
    const addIfMissing = async (name, id, data) => { const r = doc(db, name, id); if (!(await getDoc(r)).exists()) { await setDoc(r, clean(data)); return 1; } return 0; };
    let added = 0;
    for (const [i, a] of ARTWORKS.entries()) added += await addIfMissing('artworks', a.id, { order: i + 1, createdAt: Date.now(), ...a });
    for (const [i, x] of STORIES.entries()) added += await addIfMissing('stories', x.id, { order: i + 1, ...x });
    for (const [i, g] of GAMES.entries()) added += await addIfMissing('games', g.id, { order: i + 1, ...g });
    for (const [i, w] of WORKS.entries()) added += await addIfMissing('works', w.id, { order: i + 1, ...w });
    added += await addIfMissing('config', 'prices', PRICES); added += await addIfMissing('config', 'settings', SETTINGS);
    notify(); return added;
  },
};
