import { useState } from 'react';
import { useLang, L, useGo, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Field, NoOrders, PhoneField } from '../components/ui.jsx';
import { normalizePhone, DEFAULT_CC } from '../data/countries.js';
import { useCart, useConfig } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { img } from '../data/cloudinary.js';

export default function Order() {
  const { t, tx } = useLang(); const cart = useCart(); const go = useGo(); const { settings } = useConfig();
  const [f, setF] = useState({ name: '', cc: DEFAULT_CC, whatsapp: '', city: '', delivery: 'address', address: '', notes: '', wa: true });
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [fail, setFail] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const Steps = ({ n }) => (
    <ol className="trk" style={{ listStyle: 'none', padding: 0, margin: '12px 0 22px' }}>
      {[['اختر الرسمة'], ['بياناتك'], ['تم الطلب']].map(([x], i) => (<li key={x} className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>{i > 0 && <span className="ln" style={{ width: 28, flex: 'none' }} />}<span className={'dot' + (i + 1 < n ? ' done' : i + 1 === n ? ' cur' : '')}>{i + 1}</span><span style={{ fontWeight: 800 }}>{t(x)}</span></li>))}
    </ol>
  );
  if (!cart.items.length) return (
    <main className="wrap page"><h1 className="h1">{t('أكمل طلبك')}</h1><Steps n={1} />
      <div className="paper card center" style={{ padding: 40 }}><p style={{ fontWeight: 800, fontSize: 18 }}>{t('طلبي')}: 0</p><L className="btn pink" to="/shop"><Icon n="frame" s={18} />{t('اختر الرسمة')}</L></div></main>
  );
  const submit = async (e) => {
    e.preventDefault(); const er = {};
    if (!f.name.trim()) er.name = t('اكتب اسمك');
    const wa = normalizePhone(f.cc, f.whatsapp); if (!wa) er.whatsapp = t('اكتب رقم واتساب صحيحًا');
    if (!f.city.trim()) er.city = t('اكتب مدينتك');
    if (f.delivery === 'address' && !f.address.trim()) er.address = t('اكتب العنوان');
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true); setFail(false);
    try {
      const st = await getStore();
      const code = await st.createOrder({ kind: 'print', total: cart.total,
        items: cart.items.map((i) => ({ artId: i.artId, title: i.title, size: i.size, dims: i.dims, qty: i.qty, price: i.price, note: i.note || '', custom: !!i.custom })),
        customer: { name: f.name.trim(), whatsapp: normalizePhone(f.cc, f.whatsapp), city: f.city.trim(), delivery: f.delivery, address: f.address.trim(), notes: f.notes.trim(), wa: f.wa } });
      cart.clear(); go(`/order/done/${code}`);
    } catch (x) { console.error(x); setFail(true); setBusy(false); }
  };
  return (
    <main className="wrap page">
      <h1 className="h1" style={{ fontSize: 'clamp(34px,5vw,54px)' }}>{t('أكمل طلبك')}</h1><Steps n={2} />
      <NoOrders flag="acceptingOrders" />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,360px),1fr))', gap: 22, alignItems: 'start' }}>
        <form className="paper card" onSubmit={submit} noValidate style={{ padding: 22 }}>
          <h2 className="h2" style={{ marginBottom: 14 }}>{t('بياناتك')}</h2>
          <div className="form">
            <Field label={t('الاسم الكامل')} error={err.name}><input className="in" value={f.name} onChange={set('name')} placeholder={t('اسمك')} autoComplete="name" /></Field>
            <PhoneField label={t('رقم الواتساب')} cc={f.cc} onCc={(v) => setF({ ...f, cc: v })} value={f.whatsapp} onChange={(v) => setF({ ...f, whatsapp: v })} error={err.whatsapp} />
            <Field label={t('المدينة')} error={err.city}><input className="in" value={f.city} onChange={set('city')} placeholder={t('نابلس')} autoComplete="address-level2" /></Field>
            <Field label={t('طريقة الاستلام')}><select className="in" value={f.delivery} onChange={set('delivery')}><option value="address">{t('توصيل إلى العنوان')}</option><option value="pickup">{t('استلام يدوي')}</option></select></Field>
            {f.delivery === 'address' && <Field label={t('العنوان')} full error={err.address}><input className="in" value={f.address} onChange={set('address')} placeholder={t('الحي، الشارع، أقرب معلم')} autoComplete="street-address" /></Field>}
            <Field label={t('ملاحظات على الطلب')} full><textarea className="in" value={f.notes} onChange={set('notes')} placeholder={t('مثلًا: هدية، موعد مطلوب')} /></Field>
            <label className="full row" style={{ fontWeight: 700, gap: 10, flexWrap: 'nowrap' }}><input type="checkbox" checked={f.wa} onChange={set('wa')} style={{ width: 22, height: 22 }} />{t('أرسلوا لي تحديثات الطلب على واتساب')}</label>
            <div className="full row"><button className="btn pink" type="submit" disabled={busy}><Icon n="check" s={18} />{t('أرسل الطلب')}</button><L className="btn" to="/shop">{t('رجوع')}</L>{fail && <span className="err" role="alert">{t('حدث خطأ. جرّب مرة أخرى.')}</span>}</div>
          </div>
        </form>
        <aside className="paper card stack" aria-label={t('طلبي')}>
          <h2 className="h2" style={{ fontSize: 28 }}>{t('طلبي')}</h2>
          {cart.items.map((i, k) => (
            <div key={k} className="row" style={{ gap: 12, flexWrap: 'nowrap', borderBottom: '1px solid rgba(38,50,79,.2)', paddingBottom: 10 }}>
              <img src={img(i.image, 200)} alt="" style={{ width: 64, height: 76, objectFit: 'contain', background: '#fff', borderRadius: 10, border: '2px solid rgba(38,50,79,.7)' }} />
              <div style={{ flex: 1, minWidth: 0 }}><b>{tx(i.title)}</b><div className="small muted" style={{ fontWeight: 700 }}>{tx(i.size)} · {tx(i.dims)}{i.custom ? ` · ${t('سعر تقريبي')}` : ''}</div>{i.note && <div className="small" style={{ fontWeight: 700 }}>{t('النص على الرسمة')}: “{i.note}”</div>}
                <div className="step" style={{ marginTop: 4 }}><button type="button" style={{ width: 30, height: 30 }} aria-label={t('أقل')} onClick={() => cart.setQty(k, i.qty - 1)}>−</button><b>{i.qty}</b><button type="button" style={{ width: 30, height: 30 }} aria-label={t('أكثر')} onClick={() => cart.setQty(k, i.qty + 1)}>+</button></div></div>
              <div style={{ textAlign: 'end' }}><b style={{ fontSize: 18 }}>{money(i.qty * i.price)}</b><br /><button type="button" className="btn sm" style={{ marginTop: 4 }} aria-label={t('حذف')} onClick={() => cart.remove(k)}><Icon n="trash" s={16} /></button></div>
            </div>
          ))}
          <div className="row" style={{ justifyContent: 'space-between', fontWeight: 800 }}><span>{t('المجموع')}</span><b style={{ fontSize: 24 }}>{money(cart.total)}</b></div>
          {cart.items.some((i) => i.custom) && <div className="small muted" style={{ fontWeight: 700 }}>{t('المجموع يشمل سعرًا تقريبيًا للمقاس الخاص. أؤكد لك السعر على واتساب.')}</div>}
          <div className="row" style={{ justifyContent: 'space-between', fontWeight: 700 }}><span>{t('التوصيل')}</span><span>{t('يُحدَّد حسب مدينتك')}</span></div>
          <div className="ok small"><Icon n="check" s={16} /> {t('الدفع نقدًا عند الاستلام.')}</div>
        </aside>
      </div>
    </main>
  );
}
