import { useState, useRef, useEffect } from 'react';
import { useLang, useGo } from '../i18n.jsx';
import { Squiggle } from './Icon.jsx';
import Icon from './Icon.jsx';
import { uploadImage } from '../data/cloudinary.js';
import { COUNTRIES } from '../data/countries.js';
import { getStore } from '../data/index.js';
import { useConfig } from '../hooks.jsx';
import { shapeOf } from '../data/cats.js';

export function Heading({ children, tag: Tag = 'h1', size = 'h1', color }) {
  return (<div><Tag className={size}>{children}</Tag><Squiggle color={color} /></div>);
}
export function Hero({ title, text, actions, art, color }) {
  return (
    <section className="hero page">
      <div className="txt"><Heading color={color}>{title}</Heading>{text && <p>{text}</p>}{actions && <div className="row">{actions}</div>}</div>
      {art && <div className="art" aria-hidden="true">{art}</div>}
    </section>
  );
}
export const Field = ({ label, full, children, error }) => (
  <label className={'field' + (full ? ' full' : '')}><span>{label}</span>{children}{error && <span className="err" role="alert">{error}</span>}</label>
);

// Image picker for customer reference photos (up to max)
export function ImageDrop({ label, hint, value, onChange, max = 5, kind = 'customer' }) {
  const { t } = useLang();
  const ref = useRef(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const add = async (files) => {
    setErr(''); setBusy(true);
    try {
      const out = [];
      for (const f of Array.from(files).slice(0, max - value.length)) { if (f.type.startsWith('image/')) out.push(await uploadImage(f, kind)); }
      onChange([...value, ...out].slice(0, max));
    } catch { setErr(t('تعذّر رفع الصورة. جرّب صورة أصغر.')); }
    setBusy(false);
  };
  return (
    <div className="full">
      <div className="field"><span>{label}</span></div>
      <div role="button" tabIndex={0} onClick={() => ref.current.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ref.current.click()}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
        style={{ border: '2px dashed rgba(38,50,79,.6)', borderRadius: 14, padding: 16, textAlign: 'center', background: '#FFFDF6', cursor: 'pointer', fontWeight: 700 }}>
        <Icon n="upload" s={22} /> {busy ? '…' : hint}
        <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} aria-label={label} />
      </div>
      {err && <div className="err" role="alert">{err}</div>}
      {value.length > 0 && (
        <div className="row" style={{ marginTop: 10 }}>
          {value.map((u, i) => (
            <div key={i} style={{ position: 'relative' }}>
              <img src={u} alt="" style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 10, border: '2px solid rgba(38,50,79,.7)' }} />
              <button type="button" className="btn icon sm" style={{ position: 'absolute', top: -8, insetInlineEnd: -8, width: 26, minHeight: 26, borderRadius: 99 }} aria-label={t('حذف')} onClick={() => onChange(value.filter((_, j) => j !== i))}><Icon n="x" s={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// A form that creates a "request" (portrait / design / website) and goes to the confirmation page.
export function useSubmitRequest(type) {
  const go = useGo();
  const [state, setState] = useState({ busy: false, error: '' });
  const submit = async (payload) => {
    setState({ busy: true, error: '' });
    try {
      const st = await getStore();
      const code = await st.createRequest({ type, ...payload });
      go(`/order/done/${code}`);
    } catch (e) { console.error(e); setState({ busy: false, error: 'fail' }); }
  };
  return [state, submit];
}
export function NoOrders({ flag }) {
  const { t } = useLang(); const { settings } = useConfig();
  if (settings[flag] !== false) return null;
  return <div className="note" role="status" style={{ marginBottom: 14 }}>{t('الطلبات متوقفة مؤقتًا. جرّب لاحقًا.')}</div>;
}
export const Ph = ({ children, h = 160, style }) => <div className="ph" style={{ minHeight: h, ...style }}>{children}</div>;
// WhatsApp number with a country code selector. `cc` is the chosen code, `value` what she typed (no need for the 0 or the +).
export function PhoneField({ label, cc, onCc, value, onChange, error, allowEmail = false, placeholder = '59 123 4567' }) {
  const { t } = useLang(); const isMail = allowEmail && String(value).includes('@');
  return (
    <div className="field">
      <span>{label}</span>
      <div className="row" dir="ltr" style={{ flexWrap: 'nowrap', gap: 8 }}>
        {!isMail && <select className="in" dir="ltr" aria-label={t('رمز الدولة')} value={cc} onChange={(e) => onCc(e.target.value)} style={{ width: 104, flex: 'none' }}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>+{c.code}</option>)}</select>}
        <input className="in" dir="ltr" inputMode={isMail ? 'email' : 'tel'} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={isMail ? 'email' : 'tel-national'} />
      </div>
      {error && <span className="err" role="alert">{error}</span>}
    </div>
  );
}
// A drawing shown whole, never cut. With a paper size it has that shape; without one it keeps the picture's own.
// box = shape of a fixed tile the drawing is fitted into; without box it takes the full width.
export function Art({ art, src, alt, box, className = '', style }) {
  const r = shapeOf(art);
  if (!box) return <img src={src} alt={alt} loading="lazy" className={className} style={{ display: 'block', width: '100%', ...(r ? { aspectRatio: r, objectFit: 'contain', background: '#fff' } : null), ...style }} />;
  const side = r > box ? 'width' : 'height';
  return (
    <div className={'art-tile ' + className} style={{ aspectRatio: box, ...style }}>
      <img src={src} alt={alt} loading="lazy" style={r ? { aspectRatio: r, [side]: 'calc(100% - 16px)', background: '#fff' } : { width: 'calc(100% - 16px)', height: 'calc(100% - 16px)' }} />
    </div>
  );
}
// A sideways row that holds as many drawings as there are: swipe or use the arrows
export function Slider({ label, children }) {
  const { t, lang } = useLang(); const ref = useRef(null); const [at, setAt] = useState({ start: true, end: true });
  const measure = () => { const el = ref.current; if (!el) return; const x = Math.abs(el.scrollLeft); const start = x < 8; const end = x + el.clientWidth >= el.scrollWidth - 8; setAt((p) => (p.start === start && p.end === end ? p : { start, end })); };
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); });
  const go = (d) => { const el = ref.current; const rtl = getComputedStyle(el).direction === 'rtl'; el.scrollBy({ left: d * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' }); };
  const back = { flip: false, style: { transform: lang === 'en' ? undefined : 'scaleX(-1)' } };
  return (
    <div style={{ marginTop: 16 }}>
      <div className="row" style={{ justifyContent: 'flex-end', gap: 8, marginBottom: 8, display: at.start && at.end ? 'none' : 'flex' }}>
        <button type="button" className="btn sm" aria-label={t('السابق')} disabled={at.start} onClick={() => go(-1)}><Icon n="arrow" s={18} {...back} /></button>
        <button type="button" className="btn sm" aria-label={t('التالي')} disabled={at.end} onClick={() => go(1)}><Icon n="arrow" s={18} /></button>
      </div>
      <div ref={ref} role="region" aria-label={label} tabIndex={0} onScroll={measure}
        style={{ display: 'flex', gap: 16, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '4px 4px 16px', scrollbarWidth: 'thin' }}>{children}</div>
    </div>
  );
}

// Picture that zooms in under the mouse (desktop) or on tap (phone). Press Enter to zoom with the keyboard.
export function ZoomImage({ src, alt, maxHeight = 620, shape }) {
  const { t } = useLang(); const [z, setZ] = useState(null); // { x, y } in percent while zoomed
  // zoom as far as the picture is sharp: its real size divided by its size on the screen (between 2x and 3.5x)
  const ref = useRef(null); const [scale, setScale] = useState(2);
  const measure = () => { const i = ref.current; if (i && i.naturalWidth && i.clientWidth) setScale(Math.max(2, Math.min(3.5, i.naturalWidth / i.clientWidth))); };
  useEffect(measure, [src]);
  const at = (e) => { const r = e.currentTarget.getBoundingClientRect(); return { x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) }; };
  const onMove = (e) => { if (e.pointerType === 'mouse') setZ(at(e)); };
  return (
    <div>
      <div className={'zoomimg' + (z ? ' on' : '')} role="button" tabIndex={0} aria-pressed={!!z} aria-label={t('تكبير الرسمة')}
        onPointerEnter={onMove} onPointerMove={onMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setZ(null)} onClick={(e) => { if (e.nativeEvent.pointerType !== 'mouse') setZ((cur) => (cur ? null : at(e))); }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setZ((cur) => (cur ? null : { x: 50, y: 50 })); } else if (e.key === 'Escape') setZ(null); }} onBlur={() => setZ(null)}>
        <img ref={ref} onLoad={measure} className="art-img" src={src} alt={alt} draggable="false" style={{ maxHeight, aspectRatio: shape || undefined, objectFit: 'contain', background: '#fff', transform: z ? `scale(${scale})` : 'none', transformOrigin: z ? `${z.x}% ${z.y}%` : '50% 50%' }} />
      </div>
      <div className="small muted hint-hover" style={{ fontWeight: 700, marginTop: 8, textAlign: 'center' }}>{t('مرّر الماوس على الرسمة لتكبيرها')}</div>
      <div className="small muted hint-touch" style={{ fontWeight: 700, marginTop: 8, textAlign: 'center' }}>{t('اضغط على الرسمة لتكبيرها')}</div>
    </div>
  );
}
export const phone = (v) => /^[0-9+\-\s()]{7,20}$/.test(String(v).trim());
