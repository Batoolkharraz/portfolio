import { useState, useRef } from 'react';
import { useLang, useGo } from '../i18n.jsx';
import { Squiggle } from './Icon.jsx';
import Icon from './Icon.jsx';
import { uploadImage } from '../data/cloudinary.js';
import { COUNTRIES } from '../data/countries.js';
import { getStore } from '../data/index.js';
import { useConfig } from '../hooks.jsx';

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
    } catch { setErr(t('تعذّر رفع الصورة. جرّبي صورة أصغر.')); }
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
  return <div className="note" role="status" style={{ marginBottom: 14 }}>{t('الطلبات متوقفة مؤقتًا. جرّبي لاحقًا.')}</div>;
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
export const phone = (v) => /^[0-9+\-\s()]{7,20}$/.test(String(v).trim());
