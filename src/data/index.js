import { demo } from './demo.js';
// Firebase is only loaded when configured, so the demo build stays small.
const configured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID);
let storePromise = null;
export function getStore() {
  if (!storePromise) storePromise = configured ? import('./firebase.js').then((m) => m.fb) : Promise.resolve(demo);
  return storePromise;
}
export const isDemo = !configured;
