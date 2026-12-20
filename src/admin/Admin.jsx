import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate, Link } from 'react-router-dom';
import { LangProvider, useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { getStore, isDemo } from '../data/index.js';
import Login from './Login.jsx';
import Overview from './Overview.jsx';
import Artworks from './Artworks.jsx';
import { Stories, StoryEdit } from './Stories.jsx';
import Orders from './Orders.jsx';
import Requests from './Requests.jsx';
import Prices from './Prices.jsx';
import Content from './Content.jsx';
import { useData } from '../hooks.jsx';

function Shell({ user, store, lang, setLang }) {
  const { T } = useLang(); const nav = useNavigate();
  const orders = useData((st) => st.orders.list(), []); const reqs = useData((st) => st.requests.list(), []);
  const nO = (orders.data || []).filter((o) => o.status === 'new').length; const nR = (reqs.data || []).filter((o) => o.status === 'new').length;
  const L = ({ to, ic, children, n, end }) => <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'on' : '')}><Icon n={ic} s={20} flip={false} />{children}{n > 0 && <span className="pill pink" style={{ marginInlineStart: 'auto', minHeight: 22, padding: '0 8px' }}>{n}</span>}</NavLink>;
  return (
    <div className="adm">
      <nav className="adm-side" aria-label={T('لوحة التحكم', 'Dashboard')}>
        <div className="brand">{T('لوحة التحكم', 'Dashboard')}<div style={{ fontFamily: 'var(--body)', fontSize: 12, opacity: .8 }}>{user.email}</div></div>
        <L to="/admin" ic="chart" end>{T('نظرة عامة', 'Overview')}</L>
        <L to="/admin/artworks" ic="image">{T('الرسومات', 'Drawings')}</L>
        <L to="/admin/stories" ic="book">{T('القصص والستوريبورد', 'Stories and storyboards')}</L>
        <L to="/admin/orders" ic="cart" n={nO}>{T('الطلبات', 'Orders')}</L>
        <L to="/admin/requests" ic="inbox" n={nR}>{T('الرسائل والطلبات الخاصة', 'Messages and special requests')}</L>
        <L to="/admin/prices" ic="tag">{T('الأسعار', 'Prices')}</L>
        <L to="/admin/content" ic="sliders">{T('المحتوى والإعدادات', 'Content and settings')}</L>
        <div style={{ marginTop: 'auto' }} className="stack">
          <button type="button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}><Icon n="globe" s={20} flip={false} />{lang === 'en' ? 'عربي' : 'EN'}</button>
          <Link to={lang === 'en' ? '/en' : '/'} style={{ display: 'flex' }}><Icon n="eye" s={20} flip={false} />{T('عرض الموقع', 'View site')}</Link>
          <button type="button" onClick={async () => { await store.auth.logout(); nav('/admin/login'); }}><Icon n="logout" s={20} flip={false} />{T('تسجيل الخروج', 'Sign out')}</button>
        </div>
      </nav>
      <main className="adm-main">
        {isDemo && <div className="banner" style={{ borderRadius: 10, marginBottom: 14 }}>{T('وضع تجريبي: كل شيء يُحفظ في هذا المتصفح فقط.', 'Demo mode: everything is saved in this browser only.')}</div>}
        <Routes>
          <Route index element={<Overview />} />
          <Route path="artworks" element={<Artworks />} />
          <Route path="stories" element={<Stories />} />
          <Route path="stories/:id" element={<StoryEdit />} />
          <Route path="orders" element={<Orders />} />
          <Route path="requests" element={<Requests />} />
          <Route path="prices" element={<Prices />} />
          <Route path="content" element={<Content />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function Admin() {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('admin-lang') || 'ar'; } catch { return 'ar'; } });
  const setLang = (l) => { try { localStorage.setItem('admin-lang', l); } catch { /* storage blocked */ } setLangState(l); };
  const [store, setStore] = useState(null); const [user, setUser] = useState(undefined);
  useEffect(() => { getStore().then(setStore); }, []);
  useEffect(() => { if (!store) return; return store.auth.onChange((u) => setUser(u)); }, [store]);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl'; document.title = lang === 'en' ? 'Dashboard' : 'لوحة التحكم'; }, [lang]);
  return (
    <LangProvider lang={lang}>
      {!store || user === undefined ? <div aria-busy="true" style={{ padding: 40 }} /> : (
        <Routes>
          <Route path="login" element={user ? <Navigate to="/admin" replace /> : <Login store={store} lang={lang} setLang={setLang} />} />
          <Route path="*" element={user ? <Shell user={user} store={store} lang={lang} setLang={setLang} /> : <Navigate to="/admin/login" replace />} />
        </Routes>
      )}
    </LangProvider>
  );
}
