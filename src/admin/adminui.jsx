import { useState, useRef, useEffect } from 'react';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { uploadImage, img, hasCloud } from '../data/cloudinary.js';
import { getStore } from '../data/index.js';
import { useData } from '../hooks.jsx';

export const STATUS = [['new', 'جديد', 'New', 'pink'], ['progress', 'قيد التنفيذ', 'In progress', 'yellow'], ['ready', 'جاهز', 'Ready', 'green'], ['delivered', 'تم التسليم', 'Delivered', 'sky'], ['cancelled', 'ملغي', 'Cancelled', '']];
export function StatusPill({ s }) {
  const { T } = useLang(); const x = STATUS.find((a) => a[0] === s) || STATUS[0];
  return <span className={'pill ' + x[3]}>{T(x[1], x[2])}</span>;
}
export function StatusSelect({ value, onChange }) {
  const { T } = useLang();
  return <select className="in" style={{ minHeight: 36, width: 'auto', padding: '2px 10px' }} value={value || 'new'} onChange={(e) => onChange(e.target.value)} aria-label={T('الحالة', 'Status')}>{STATUS.map(([k, a, e]) => <option key={k} value={k}>{T(a, e)}</option>)}</select>;
}
export const Lbl = ({ label, children, full, hint }) => <label className={'field' + (full ? ' full' : '')}><span>{label}</span>{children}{hint && <small className="muted" style={{ fontWeight: 600 }}>{hint}</small>}</label>;
// A bilingual text field: Arabic + English inputs side by side
export function Bi({ label, value = {}, onChange, area, full = true }) {
  const { T } = useLang(); const Tag = area ? 'textarea' : 'input';
  return (
    <div className={'field' + (full ? ' full' : '')} role="group" aria-label={label}><span>{label}</span>
      <div className="grid g2" style={{ gap: 10 }}>
        <Tag className="in" dir="rtl" lang="ar" value={value?.ar || ''} placeholder={T('بالعربية', 'In Arabic')} onChange={(e) => onChange({ ...value, ar: e.target.value })} />
        <Tag className="in" dir="ltr" lang="en" value={value?.en || ''} placeholder={T('بالإنجليزية', 'In English')} onChange={(e) => onChange({ ...value, en: e.target.value })} />
      </div>
    </div>
  );
}
export function Toggle({ label, checked, onChange }) {
  return <label className="row" style={{ gap: 10, fontWeight: 700, flexWrap: 'nowrap' }}><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 22, height: 22 }} />{label}</label>;
}
// Upload one image (Cloudinary or demo data URL)
export function ImageField({ value, onChange, label, w = 120, h = 120, fit = 'cover', opts }) {
  const { T } = useLang(); const ref = useRef(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const pick = async (f) => { if (!f) return; setBusy(true); setErr(''); try { onChange(await uploadImage(f, 'admin', opts)); } catch { setErr(T('تعذّر الرفع', 'Upload failed')); } setBusy(false); };
  return (
    <div className="stack" style={{ gap: 6 }}>
      {label && <b>{label}</b>}
      <div role="button" tabIndex={0} onClick={() => ref.current.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ref.current.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
        style={{ width: w, height: h, border: '2px dashed rgba(38,50,79,.5)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', background: '#FFFDF6', textAlign: 'center', padding: 4, fontSize: 13, fontWeight: 700 }}>
        {value ? <img src={img(value, 300)} alt="" style={{ width: '100%', height: '100%', objectFit: fit }} /> : <span><Icon n="upload" s={22} /><br />{busy ? '…' : T('ارفعي صورة', 'Upload')}</span>}
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} aria-label={label || T('ارفعي صورة', 'Upload')} />
      </div>
      {err && <span className="err" role="alert">{err}</span>}
      {value && <button type="button" className="btn sm" onClick={() => onChange('')}><Icon n="trash" s={14} />{T('إزالة', 'Remove')}</button>}
    </div>
  );
}
// Upload several pictures at once, reorder by removing and adding
export function GalleryField({ value = [], onChange, label, max = 8, onBusy = () => {} }) {
  const { T } = useLang(); const ref = useRef(null); const [busy, setBusy] = useState(''); const [err, setErr] = useState('');
  const add = async (files) => {
    const picked = [...files].filter((f) => f.type.startsWith('image/')); const list = picked.slice(0, max - value.length); const out = [];
    setErr(picked.length > list.length ? T(`الحد الأقصى ${max} صور`, `Up to ${max} pictures`) : '');
    onBusy(true);
    for (const [i, f] of list.entries()) {
      setBusy(T(`جارٍ الرفع ${i + 1} / ${list.length}`, `Uploading ${i + 1} / ${list.length}`));
      // without Cloudinary all pictures share one 1 MB database entry, so each is kept small
      try { out.push(await uploadImage(f, 'admin', hasCloud ? {} : { max: 1400, budget: 90000 })); } catch { setErr(T('تعذّر الرفع', 'Upload failed')); }
    }
    setBusy(''); onBusy(false); if (out.length) onChange((cur) => [...(cur || []), ...out].slice(0, max));
  };
  return (
    <div className="field full" role="group" aria-label={label}><span>{label}</span>
      <div className="row" style={{ gap: 10 }}>
        {value.map((u, i) => (
          <div key={i} className="stack" style={{ gap: 4 }}><img src={img(u, 120)} alt="" style={{ width: 90, height: 70, objectFit: 'cover', borderRadius: 8, border: '2px solid rgba(38,50,79,.5)' }} />
            <button type="button" className="btn sm" aria-label={T(`إزالة الصورة ${i + 1}`, `Remove picture ${i + 1}`)} onClick={() => onChange((cur) => cur.filter((_, j) => j !== i))}><Icon n="trash" s={14} flip={false} /></button></div>
        ))}
        {value.length < max && <button type="button" className="btn sm" disabled={!!busy} onClick={() => ref.current.click()}><Icon n="upload" s={16} flip={false} />{busy || T('إضافة صور', 'Add pictures')}</button>}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      {err && <span className="err" role="alert">{err}</span>}
    </div>
  );
}
export function Confirm({ children, onYes, label, yes }) {
  const { T } = useLang(); const [ask, setAsk] = useState(false);
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t); }, [ask]);
  return ask ? <span className="row" style={{ gap: 6 }}><button type="button" className="btn sm" style={{ background: '#FFB3B3' }} onClick={() => { setAsk(false); onYes(); }}>{yes || T('تأكيد الحذف', 'Confirm delete')}</button><button type="button" className="btn sm" onClick={() => setAsk(false)}>{T('إلغاء', 'Cancel')}</button></span>
    : <button type="button" className="btn sm" onClick={() => setAsk(true)} aria-label={label}>{children}</button>;
}
export const fmtDate = (ts, lang) => (ts ? new Date(ts).toLocaleString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }) : '');
export function PageHead({ title, children }) { return <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}><h1 style={{ margin: 0 }}>{title}</h1><div className="row">{children}</div></div>; }
export function useSave() {
  const { T } = useLang(); const [st, setSt] = useState('');
  const run = async (fn) => { setSt('…'); try { await fn(); setSt(T('تم الحفظ', 'Saved')); setTimeout(() => setSt(''), 2500); } catch (e) { console.error(e); const big = /exceed|too large|1048576|maximum size|toobig/i.test(String(e?.message || e)); setSt(big ? T('الصور كثيرة أو كبيرة على التخزين المجاني. فعّلي Cloudinary لرفع صور بجودة عالية وبعدد كبير.', 'The pictures are too many or too big for the free database. Turn on Cloudinary for high quality and many pictures.') : T('تعذّر الحفظ. تأكدي من تسجيل الدخول.', 'Could not save. Check that you are signed in.')); } };
  return [st, run];
}
export const useStoreData = (fn, deps) => useData(fn, deps);
export { money, getStore };
