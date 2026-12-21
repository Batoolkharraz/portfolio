import { useState, useEffect, useRef, useCallback } from 'react';
import { useLang } from '../i18n.jsx';
import Icon from './Icon.jsx';
import { img } from '../data/cloudinary.js';
import { useWidth } from '../hooks.jsx';
import { shapeOf } from '../data/cats.js';

// width / height the pages are shown in: the chosen paper size, otherwise the shape most of the pictures have
export function useShape(story, fallback = 0.78) {
  const chosen = shapeOf(story);
  const srcs = (story?.pages || []).map((p) => p.image).filter(Boolean);
  const [auto, setAuto] = useState(null);
  useEffect(() => {
    let live = true;
    const read = (src) => new Promise((done) => { const im = new Image(); im.onload = () => done(im.naturalWidth / im.naturalHeight); im.onerror = () => done(null); im.src = img(src, 400); });
    Promise.all(srcs.map(read)).then((all) => { const r = all.filter(Boolean).sort((a, b) => a - b); if (live) setAuto(r[Math.floor(r.length / 2)] || null); });
    return () => { live = false; };
  }, [srcs.join('|')]);
  return chosen || auto || fallback;
}

const Page = ({ p, n, alt, style, w = 900 }) => p?.image
  ? <img src={img(p.image, w)} alt={alt} draggable="false" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', background: '#fff', ...style }} />
  : <div className="ph" style={{ width: '100%', height: '100%', minHeight: 0, borderRadius: 0, border: 0, fontSize: 28, ...style }}>{n}</div>;
const useKeys = (prev, next) => useEffect(() => {
  const f = (e) => { if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); };
  window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
}, [prev, next]);
// In RTL the "arrow" icon points left (= forward). Direction helpers:
function useNav(len, start = 0) {
  const { lang } = useLang(); const rtl = lang !== 'en';
  const [i, setI] = useState(start);
  const next = useCallback(() => setI((x) => Math.min(len - 1, x + 1)), [len]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  // arrow keys follow what is drawn on screen
  useKeys(rtl ? next : prev, rtl ? prev : next);
  return { i, setI, next, prev, rtl };
}
const BtnCss = { width: 48, minHeight: 48, borderRadius: 99 };
const BackIcon = ({ rtl }) => <Icon n="arrow" s={22} flip={false} style={{ transform: rtl ? 'scaleX(-1)' : 'none' }} />;
function NavBtns({ i, len, prev, next, rtl }) {
  return {
    Fwd: <button type="button" className="btn icon yellow" aria-label={rtl ? 'التالي' : 'Next'} style={BtnCss} onClick={next} disabled={i >= len - 1}><Icon n="arrow" s={22} /></button>,
    Back: <button type="button" className="btn icon yellow" aria-label={rtl ? 'السابق' : 'Previous'} style={BtnCss} onClick={prev} disabled={i <= 0}><BackIcon rtl={rtl} /></button>,
  };
}
const label = (rtl, a, b) => (rtl ? a : b);

// 1. 3D fan (coverflow)
export function Coverflow({ story, alt }) {
  const { tx, lang } = useLang(); const pages = story.pages; const { i, setI, next, prev, rtl } = useNav(pages.length);
  const { Fwd, Back } = NavBtns({ i, len: pages.length, prev, next, rtl });
  const w = useWidth(); const r = useShape(story); const wide = r > 1.2;
  const pw = Math.min(wide ? Math.min(720, w * (w < 720 ? 0.84 : 0.68)) : Math.min(360, w * 0.62), 460 * r), ph = pw / r;
  const step = wide ? Math.max(44, pw * 0.24) : Math.max(60, pw * 0.42);
  return (
    <div className="sv" style={{ background: 'linear-gradient(#26324F,#161D33)', borderRadius: 24, border: '2px solid #1F2842', padding: '36px 8px 22px', overflow: 'hidden', color: '#fff' }}>
      <div className="cover3d" style={{ position: 'relative', height: ph + 30, perspective: 1400 }}>
        {pages.map((p, k) => {
          const d = k - i; if (Math.abs(d) > 3) return null; const sgn = (rtl ? -1 : 1) * Math.sign(d);
          return (
            <button key={k} type="button" onClick={() => setI(k)} aria-label={`${alt} ${k + 1}`} aria-current={d === 0}
              style={{ position: 'absolute', left: '50%', top: 10, width: pw, height: ph, margin: 0, padding: 0, border: '3px solid #fff', borderRadius: 10, overflow: 'hidden', background: '#fff', cursor: d === 0 ? 'default' : 'pointer', transition: 'transform .45s, opacity .45s',
                transform: `translateX(calc(-50% + ${(rtl ? -1 : 1) * d * step}px)) translateZ(${-Math.abs(d) * 90}px) rotateY(${-sgn * Math.min(60, Math.abs(d) * 45)}deg)`, zIndex: 10 - Math.abs(d), opacity: Math.abs(d) > 2 ? .4 : 1, boxShadow: '0 18px 30px rgba(0,0,0,.45)' }}>
              <Page p={p} n={k + 1} alt={`${alt} ${k + 1}`} />
            </button>
          );
        })}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 18, marginTop: 8 }}>{Back}{Fwd}</div>
      <div style={{ textAlign: 'center', fontWeight: 800, marginTop: 10, minHeight: 28 }}>{tx(pages[i]?.text)}</div>
      <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: 6 }} role="tablist">{pages.map((_, k) => <button key={k} type="button" aria-label={`${k + 1}`} aria-selected={k === i} role="tab" onClick={() => setI(k)} style={{ width: k === i ? 22 : 10, height: 10, borderRadius: 99, border: 0, background: k === i ? '#FFD76A' : 'rgba(255,255,255,.4)', cursor: 'pointer', padding: 0 }} />)}</div>
      <div className="center small" style={{ opacity: .85, marginTop: 8, fontWeight: 700 }}>{i + 1} {lang === 'en' ? 'of' : 'من'} {pages.length}</div>
    </div>
  );
}

// 2. Flip book: a cover, then two-page spreads (one page at a time on phones)
export function Flipbook({ story, alt }) {
  const { lang } = useLang(); const rtl = lang !== 'en'; const w = useWidth(); const r = useShape(story); const single = w < 720 || r > 1.2;
  const cover = story.cover ? { image: story.cover } : story.pages[0];
  const pages = [{ ...cover, cover: true }, ...story.pages.filter((p, k) => !(k === 0 && p.image === cover.image))];
  const spreads = single ? pages.map((p) => [p]) : [[pages[0]], ...Array.from({ length: Math.ceil((pages.length - 1) / 2) }, (_, k) => pages.slice(1 + k * 2, 3 + k * 2))];
  const [s, setS] = useState(0); const [flip, setFlip] = useState(0); // flip: +1 forward, -1 back
  const go = useCallback((d) => { if (flip) return; const n = s + d; if (n < 0 || n >= spreads.length) return; if (single || spreads[s].length < 2 || spreads[n].length < 2) { setS(n); return; } setFlip(d); setTimeout(() => { setS(n); setFlip(0); }, 520); }, [s, flip, spreads, single]);
  const fwd = () => go(1), back = () => go(-1);
  useKeys(rtl ? fwd : back, rtl ? back : fwd);
  const cur = spreads[s] || spreads[spreads.length - 1];
  const pw = Math.min(single ? Math.min(w - 46, r > 1.2 ? 900 : 420) : (Math.min(w, 1100) - 100) / 2, 560 * r); const H = pw / r;
  // in an RTL book the first page of a spread is on the right
  const order = single || cur.length < 2 ? cur : (rtl ? [cur[1], cur[0]] : cur);
  const leafCss = { position: 'absolute', top: 0, height: '100%', width: pw, transformStyle: 'preserve-3d', transition: 'transform .52s ease-in-out', zIndex: 5 };
  // forward side = the side where the reader finishes the spread (rtl: left, ltr: right)
  const frontIsLeft = rtl;
  const nxt = spreads[Math.min(spreads.length - 1, s + 1)], prv = spreads[Math.max(0, s - 1)];
  const lift = flip === 1 ? { transform: `rotateY(${frontIsLeft ? 180 : -180}deg)` } : {};
  return (
    <div className="sv" style={{ padding: '20px 0' }}>
      <div style={{ position: 'relative', width: single || cur.length < 2 ? pw : pw * 2, height: H, margin: '0 auto', perspective: 2000, boxShadow: '0 22px 36px rgba(38,50,79,.35)', borderRadius: 8, background: '#fff', border: '3px solid #26324F' }}>
        <div style={{ display: 'flex', height: '100%', width: '100%', direction: 'ltr' }}>{order.map((p, k) => <div key={k} style={{ width: pw, height: '100%', borderInlineEnd: order.length > 1 && k === 0 ? '2px solid rgba(38,50,79,.35)' : 0 }}><Page p={p} n={(p === cur[0] ? 1 : 2)} alt={`${alt} ${s + 1}`} /></div>)}</div>
        {flip === 1 && cur.length === 2 && nxt.length === 2 && (
          <div aria-hidden="true" style={{ ...leafCss, [frontIsLeft ? 'left' : 'left']: frontIsLeft ? 0 : pw, transformOrigin: frontIsLeft ? 'right center' : 'left center', ...lift }}>
            <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: '#fff' }}><Page p={frontIsLeft ? cur[1] : cur[1]} n="" alt="" /></div>
            <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: '#fff' }}><Page p={nxt[0]} n="" alt="" /></div>
          </div>)}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 18, marginTop: 16 }}>
        <button type="button" className="btn icon yellow" style={{ width: 48, minHeight: 48, borderRadius: 99 }} aria-label={label(rtl, 'السابق', 'Previous')} onClick={back} disabled={s === 0}><BackIcon rtl={rtl} /></button>
        <b dir="ltr" style={{ minWidth: 70, textAlign: 'center' }}>{s + 1} / {spreads.length}</b>
        <button type="button" className="btn icon yellow" style={{ width: 48, minHeight: 48, borderRadius: 99 }} aria-label={label(rtl, 'التالي', 'Next')} onClick={fwd} disabled={s === spreads.length - 1}><Icon n="arrow" s={22} /></button>
      </div>
    </div>
  );
}

// 3. Vertical strip
export function Strip({ story, alt }) {
  const { tx, lang } = useLang(); const ref = useRef(null); const [p, setP] = useState(0); const chosen = shapeOf(story);
  useEffect(() => {
    const f = () => { const r = ref.current?.getBoundingClientRect(); if (!r) return; const tot = r.height - window.innerHeight; setP(Math.max(0, Math.min(1, tot > 0 ? -r.top / tot : 0))); };
    f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <div className="sv" style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
      <div ref={ref} style={{ flex: 1, maxWidth: 640, margin: '0 auto' }} className="stack">
        {story.pages.map((pg, k) => (
          <figure key={k} style={{ margin: 0 }} className="paper"><div style={{ aspectRatio: pg.image ? undefined : chosen || '3/4' }}><Page p={pg} n={k + 1} alt={`${alt} ${k + 1}`} style={{ height: 'auto', aspectRatio: pg.image ? chosen || undefined : undefined, borderRadius: 18 }} /></div>
            {tx(pg.text) && <figcaption style={{ padding: 12, fontWeight: 700 }}>{tx(pg.text)}</figcaption>}</figure>
        ))}
      </div>
      <div style={{ position: 'sticky', top: 20, width: 12, height: 'min(70vh,420px)', borderRadius: 99, background: 'rgba(255,255,255,.7)', border: '2px solid #26324F', overflow: 'hidden', flex: 'none' }} role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin="0" aria-valuemax="100" aria-label={lang === 'en' ? 'Reading progress' : 'تقدّم القراءة'}>
        <div style={{ height: `${p * 100}%`, background: 'linear-gradient(#F4A3B5,#F29AB0)' }} />
      </div>
    </div>
  );
}

// 4. Cinema frame
const SHOTS = { wide: 'لقطة واسعة', medium: 'لقطة متوسطة', close: 'لقطة قريبة' };
export function Film({ story, alt }) {
  const { t, tx, lang } = useLang(); const pages = story.pages; const { i, setI, next, prev, rtl } = useNav(pages.length);
  const { Fwd, Back } = NavBtns({ i, len: pages.length, prev, next, rtl });
  const p = pages[i]; const tot = pages.reduce((a, x) => a + (Number(x.sec) || 0), 0);
  const Stat = ({ ic, h, v }) => <div className="paper card row" style={{ gap: 10, padding: 12, flexWrap: 'nowrap' }}><Icon n={ic} s={22} /><div><div className="small muted" style={{ fontWeight: 700, lineHeight: 1.2 }}>{h}</div><b>{v}</b></div></div>;
  const secs = (n) => (lang === 'en' ? `${n} second${n == 1 ? '' : 's'}` : `${n} ${n == 1 ? 'ثانية' : n == 2 ? 'ثانيتان' : 'ثوانٍ'}`);
  return (
    <div className="sv stack" style={{ gap: 18 }}>
      <div style={{ background: '#161D33', border: '2px solid #1F2842', borderRadius: 24, padding: 10, position: 'relative' }}>
        <div style={{ position: 'relative', aspectRatio: '16/9', background: '#fff', borderRadius: 14, overflow: 'hidden' }}>
          <Page p={p} n={i + 1} alt={`${alt} ${i + 1}`} w={1400} style={{ objectFit: 'contain', background: '#fff' }} />
          <span className="pill yellow" style={{ position: 'absolute', top: 10, insetInlineStart: 10 }}>{t('المشهد ')}{String(i + 1).padStart(2, '0')}</span>
          {p.shot && <span className="pill" style={{ position: 'absolute', top: 10, insetInlineEnd: 10, background: 'rgba(22,29,51,.85)', color: '#fff', border: 0 }}>{t(SHOTS[p.shot])} · {secs(p.sec)}</span>}
        </div>
      </div>
      <div className="paper card row" style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>{Back}<div className="center" style={{ flex: 1 }}><div className="small muted" style={{ fontWeight: 700 }}>{t('نص المشهد')}</div><div style={{ fontFamily: 'var(--display)', fontSize: 'clamp(20px,3vw,30px)' }}>{tx(p.text) || '—'}</div></div>{Fwd}</div>
      <div className="grid g4 keep2" style={{ gap: 12 }}>
        <Stat ic="eye" h={t('نوع اللقطة')} v={p.shot ? t(SHOTS[p.shot]) : '—'} /><Stat ic="clock" h={t('مدة المشهد')} v={secs(p.sec || 0)} />
        <Stat ic="list" h={t('المشهد')} v={`${i + 1} ${lang === 'en' ? 'of' : 'من'} ${pages.length}`} /><Stat ic="layers" h={t('المدة الكلية')} v={secs(tot)} />
      </div>
      <div style={{ background: '#161D33', borderRadius: 14, padding: '14px 10px', display: 'flex', gap: 8, overflowX: 'auto', border: '2px solid #1F2842' }} role="tablist">
        {pages.map((pg, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`${k + 1}`} onClick={() => setI(k)} style={{ flex: 'none', width: 96, height: 62, padding: 0, border: k === i ? '3px solid #FFD76A' : '3px solid transparent', borderRadius: 6, overflow: 'hidden', background: '#fff', cursor: 'pointer', position: 'relative' }}><Page p={pg} n={k + 1} alt="" w={200} /><b style={{ position: 'absolute', bottom: 2, insetInlineStart: 4, fontSize: 11, color: '#fff', textShadow: '0 1px 2px #000' }}>{String(k + 1).padStart(2, '0')}</b></button>)}
      </div>
    </div>
  );
}

// 5. Scene board
export function Grid({ story, alt }) {
  const { tx, t, lang } = useLang(); const rtl = lang !== 'en'; const pages = story.pages; const [o, setO] = useState(-1); const r = useShape(story, 4 / 3);
  const close = () => setO(-1);
  useEffect(() => { if (o < 0) return; const f = (e) => { if (e.key === 'Escape') close(); const fw = (x) => Math.min(pages.length - 1, x + 1), bk = (x) => Math.max(0, x - 1); if (e.key === 'ArrowLeft') setO(rtl ? fw : bk); if (e.key === 'ArrowRight') setO(rtl ? bk : fw); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [o, pages.length, rtl]);
  return (
    <div className="sv">
      <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fill,minmax(min(100%,${r > 1.2 ? 300 : 190}px),1fr))`, gap: 14 }}>
        {pages.map((p, k) => (
          <button key={k} type="button" className="paper lift2" onClick={() => setO(k)} aria-label={`${alt} ${k + 1}`} style={{ padding: 0, overflow: 'hidden', cursor: 'zoom-in', position: 'relative', aspectRatio: r, display: 'block' }}>
            <Page p={p} n={k + 1} alt="" w={500} /><span className="pill yellow" style={{ position: 'absolute', top: 8, insetInlineStart: 8 }}>{k + 1}</span></button>))}
      </div>
      {o >= 0 && (
        <div role="dialog" aria-modal="true" aria-label={alt} onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(22,29,51,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, flexDirection: 'column', gap: 12 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 'min(1000px,100%)', maxHeight: '78vh', background: '#fff', borderRadius: 14, overflow: 'hidden', border: '3px solid #fff' }}><img src={img(pages[o].image, 1400)} alt={`${alt} ${o + 1}`} style={{ display: 'block', maxWidth: '100%', maxHeight: '78vh', objectFit: 'contain' }} /></div>
          <div onClick={(e) => e.stopPropagation()} className="row" style={{ color: '#fff', fontWeight: 800 }}><span>{tx(pages[o].text)}</span><button type="button" className="btn sm" onClick={close}><Icon n="x" s={16} />{t('إغلاق')}</button></div>
        </div>)}
    </div>
  );
}
export const VIEWERS = { coverflow: Coverflow, flipbook: Flipbook, strip: Strip, film: Film, grid: Grid };
