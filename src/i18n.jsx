import { createContext, useContext, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import EN from './i18n/en.json';
import EXTRA from './i18n/extra.json';

const Ctx = createContext({ lang: 'ar', t: (s) => s, tx: (v) => v, T: (a) => a });
export const useLang = () => useContext(Ctx);

export function LangProvider({ lang, children }) {
  const value = useMemo(() => {
    const t = (s) => (lang === 'en' ? (EXTRA[s] ?? EN[s] ?? s) : s);
    // tx: a bilingual data field {ar,en} (or a plain string) -> text for the current language, with fallback
    const tx = (v) => {
      if (v == null) return '';
      if (typeof v === 'string') return v;
      return (lang === 'en' ? v.en || v.ar : v.ar || v.en) || '';
    };
    const T = (ar, en) => (lang === 'en' ? en : ar);
    return { lang, t, tx, T, dir: lang === 'en' ? 'ltr' : 'rtl' };
  }, [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const withLang = (lang, to) => (lang === 'en' ? '/en' + (to === '/' ? '' : to) : to);

// Link that keeps the current language
export function L({ to, ...p }) {
  const { lang } = useLang();
  return <Link to={withLang(lang, to)} {...p} />;
}
export function useGo() {
  const { lang } = useLang();
  const nav = useNavigate();
  return (to, opts) => nav(withLang(lang, to), opts);
}
// path of the same page in the other language
export function useOtherLangPath() {
  const { lang } = useLang();
  const loc = useLocation();
  const p = loc.pathname;
  const other = lang === 'en' ? p.replace(/^\/en/, '') || '/' : '/en' + (p === '/' ? '' : p);
  return other + loc.search;
}
export const money = (n) => '₪' + (Math.round(Number(n) * 100) / 100).toString();
