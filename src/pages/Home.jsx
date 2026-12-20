import { useMemo, useState, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang, withLang } from '../i18n.jsx';
import { useWidth, useHeight, useConfig } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';
import roomAr from '../room/room.ar.html?raw';
import roomEn from '../room/room.en.html?raw';
import roomMAr from '../room/roomm.ar.html?raw';
import roomMEn from '../room/roomm.en.html?raw';

const SRC = { ar: [roomAr, roomMAr], en: [roomEn, roomMEn] };
const HASH = import.meta.env.VITE_ROUTER === 'hash';
// The desk scene is drawn 1440 wide. CROP is the line (in drawing pixels) that has to stay inside the screen
// (the bottom of the cabinet and legs); LIFT is how far the drawing slides up behind the header.
const CROP = 1205; const LIFT = 110;
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const mobileH = (h) => Number((h.match(/height:(\d+)px; margin-top:6px/) || [0, 1784])[1]) + 6;

export default function Home() {
  const { lang, tx } = useLang();
  const { settings } = useConfig();
  const nav = useNavigate();
  const vw = useWidth();
  const vh = useHeight();
  const [headBottom, setHeadBottom] = useState(100);
  useLayoutEffect(() => { const el = document.querySelector('header.hdr'); if (el) setHeadBottom(el.getBoundingClientRect().bottom + window.scrollY); }, [vw, vh]);
  const mobile = vw < 860;
  const cw = typeof document !== 'undefined' ? document.documentElement.clientWidth || vw : vw; // without the scrollbar
  const raw = SRC[lang][mobile ? 1 : 0];
  // internal links get the language prefix (and a # when the site uses hash routing)
  const name = tx(settings.displayName); const photo = settings.photo;
  const html = useMemo(() => {
    let x = raw.split('/img/').join(`${import.meta.env.BASE_URL}img/`).replace(/href="(\/[^"]*)"/g, (m, h) => (h.startsWith('/img/') ? m : `href="${HASH ? '#' : ''}${withLang(lang, h)}"`));
    // your photo and name on the card (the placeholders are replaced only when you have set them)
    if (photo) x = x.replace(/(<div data-picture-slot[^>]*>)[^<]*(<\/div>)/, (m, a, b) => `${a}<img src="${esc(img(photo, 500))}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px;display:block">${b}`);
    if (name && !/^\[.*\]$/.test(name)) x = x.replace(/\[اسمك\]|\[Your name\]/g, esc(name));
    return x;
  }, [raw, lang, photo, name]);
  const baseW = mobile ? 390 : 1440;
  const baseH = mobile ? mobileH(raw) : 1500;
  // desktop: fit the whole desk in the screen height (never wider than the screen), the wall fills the sides
  const fit = (vh - 6 - headBottom) / (CROP - LIFT);
  const scale = mobile ? Math.min(vw / 390, 1.35) : Math.max(0.42, Math.min(1.2, cw / 1440, fit));
  const lift = mobile ? 0 : LIFT * scale;
  // wide screens: spread the frames and the desk sideways (k) and grow the things a little (g), so the scene fills the width
  const k = mobile ? 1 : Math.max(1, Math.min(1.75, (cw / scale / 2 - 40) / 690));
  const g = 1 + (k - 1) * 0.33;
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
        <div className="room-scale" style={mobile ? { width: baseW, height: baseH, transform: `translateX(-${(baseW * scale) / 2}px) scale(${scale})` } : { left: 0, width: cw / scale, height: baseH, transform: `scale(${scale})`, '--k': k, '--g': g }} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </main>
  );
}
