import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang, withLang } from '../i18n.jsx';
import { useWidth } from '../hooks.jsx';
import roomAr from '../room/room.ar.html?raw';
import roomEn from '../room/room.en.html?raw';
import roomMAr from '../room/roomm.ar.html?raw';
import roomMEn from '../room/roomm.en.html?raw';

const SRC = { ar: [roomAr, roomMAr], en: [roomEn, roomMEn] };
const HASH = import.meta.env.VITE_ROUTER === 'hash';
const mobileH = (h) => Number((h.match(/height:(\d+)px; margin-top:6px/) || [0, 1784])[1]) + 6;

export default function Home() {
  const { lang } = useLang();
  const nav = useNavigate();
  const vw = useWidth();
  const mobile = vw < 860;
  const raw = SRC[lang][mobile ? 1 : 0];
  // internal links get the language prefix (and a # when the site uses hash routing)
  const html = useMemo(() => raw.split('/img/').join(`${import.meta.env.BASE_URL}img/`).replace(/href="(\/[^"]*)"/g, (m, h) => (h.startsWith('/img/') ? m : `href="${HASH ? '#' : ''}${withLang(lang, h)}"`)), [raw, lang]);
  const baseW = mobile ? 390 : 1440;
  const baseH = mobile ? mobileH(raw) : 1500;
  const scale = mobile ? Math.min(vw / 390, 1.35) : Math.min(1, vw / 1440);
  const lift = mobile ? 0 : 70 * scale;
  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const h = a.getAttribute('href');
    const path = HASH ? (h.startsWith('#/') ? h.slice(1) : null) : (h.startsWith('/') ? h : null);
    if (path) { e.preventDefault(); nav(path); }
  };
  return (
    <main>
      <h1 className="sr">{lang === 'en' ? 'Home: the desk' : 'الصفحة الرئيسية: المكتب'}</h1>
      <div className="room-wrap" style={{ width: '100%', height: baseH * scale - lift, marginTop: -lift }} onClick={onClick}>
        <div className="room-scale" style={{ width: baseW, height: baseH, transform: `translateX(-${(baseW * scale) / 2}px) scale(${scale})` }} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </main>
  );
}
