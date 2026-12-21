import { useState, useEffect } from 'react';
import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useConfig, portraitFees } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { PageHead, Bi, Lbl, Confirm, useSave } from './adminui.jsx';

const PKGS = [['face', 'الوجه', 'Face only'], ['half', 'نصف الجسم', 'Half body'], ['full', 'الجسم كاملًا', 'Full body']];

export default function Prices() {
  const { T } = useLang(); const { prices, loaded } = useConfig(); const [p, setP] = useState(null); const [msg, run] = useSave();
  useEffect(() => {
    if (p || !loaded) return;
    const x = JSON.parse(JSON.stringify(prices));
    x.portrait.fees = Object.fromEntries(PKGS.map(([k]) => [k, portraitFees(x.portrait, k)]));
    setP(x);
  }, [prices, loaded]); // eslint-disable-line
  if (!p) return <div aria-busy="true" />;
  const setSize = (i, patch) => setP((x) => ({ ...x, printSizes: x.printSizes.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const setPort = (k, v) => setP((x) => ({ ...x, portrait: { ...x.portrait, [k]: v === '' ? '' : Number(v) } }));
  const setFee = (pkg, k, v) => setP((x) => ({ ...x, portrait: { ...x.portrait, fees: { ...x.portrait.fees, [pkg]: { ...x.portrait.fees[pkg], [k]: v === '' ? '' : Number(v) } } } }));
  const save = () => run(async () => { const st = await getStore(); await st.saveConfig({ prices: { ...p, printSizes: p.printSizes.map((s) => ({ ...s, price: Number(s.price) || 0 })) } }); });
  const num = (v, on, label, hint) => <Lbl label={label} hint={hint}><input className="in" type="number" min="0" step="any" inputMode="decimal" dir="ltr" value={v ?? ''} onChange={(e) => on(e.target.value)} /></Lbl>;
  return (
    <div className="stack" style={{ gap: 16 }}>
      <PageHead title={T('الأسعار', 'Prices')}><span role="status" style={{ fontWeight: 800 }}>{msg}</span><button type="button" className="btn pink" onClick={save}><Icon n="check" s={18} flip={false} />{T('حفظ الأسعار', 'Save prices')}</button></PageHead>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('مقاسات المطبوعات (₪)', 'Print sizes (₪)')}</h2>
        <p className="muted" style={{ margin: 0, fontWeight: 600 }}>{T('هذا هو السعر العام لكل مقاس. يمكنك تغيير سعر رسمة معيّنة من صفحة الرسومات.', 'This is the default price for each size. You can change the price of one drawing on the Drawings page.')}</p>
        {p.printSizes.map((s, i) => (
          <div key={s.id} className="card" style={{ background: '#FFFDF6', padding: 12 }}>
            <div className="grid g4 keep2" style={{ alignItems: 'end' }}>
              <Bi label={T('الاسم', 'Name')} value={s.label} onChange={(v) => setSize(i, { label: v })} full />
              <Bi label={T('القياس', 'Dimensions')} value={s.dims} onChange={(v) => setSize(i, { dims: v })} full />
              {num(s.price, (v) => setSize(i, { price: v }), T('السعر ₪', 'Price ₪'))}
              <div><Confirm onYes={() => setP((x) => ({ ...x, printSizes: x.printSizes.filter((_, j) => j !== i) }))} label={T('حذف المقاس', 'Delete size')}><Icon n="trash" s={14} flip={false} /></Confirm></div>
            </div>
          </div>))}
        <button type="button" className="btn" onClick={() => setP((x) => ({ ...x, printSizes: [...x.printSizes, { id: 's' + Date.now().toString(36), label: { ar: '', en: '' }, dims: { ar: '', en: '' }, price: 0 }] }))}><Icon n="plus" s={18} flip={false} />{T('مقاس جديد', 'New size')}</button>
      </section>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('المقاس الخاص (عرض × ارتفاع)', 'Custom print size (width × height)')}</h2>
        <p className="muted" style={{ margin: 0, fontWeight: 600 }}>{T('عندما تختار الزبونة مقاسًا خاصًا يظهر لها سعر تقريبي = المساحة × سعر السنتيمتر المربع، ولا يقل عن أقل سعر. تؤكدين لها السعر على واتساب.', 'When a customer picks a custom size she sees an estimate = area × price per square centimetre, never lower than the lowest price. You confirm the price with her on WhatsApp.')}</p>
        <div className="grid g3">
          {num(p.custom?.perCm2, (v) => setP((x) => ({ ...x, custom: { ...x.custom, perCm2: v === '' ? '' : Number(v) } })), T('سعر السنتيمتر المربع (₪)', 'Price per square cm (₪)'), T('مثال: 0.05 يعني ٢٤٠٠ سم² = ١٢٠ ₪', 'Example: 0.05 means 2400 cm² = ₪120'))}
          {num(p.custom?.min, (v) => setP((x) => ({ ...x, custom: { ...x.custom, min: v === '' ? '' : Number(v) } })), T('أقل سعر (₪)', 'Lowest price (₪)'))}
        </div></section>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('باقات البورتريه (₪)', 'Portrait packages (₪)')}</h2>
        {PKGS.map(([k, ar, en]) => (
          <fieldset key={k} className="card" style={{ background: '#FFFDF6', padding: 12, margin: 0, minWidth: 0 }}>
            <legend style={{ fontWeight: 800, padding: '0 6px' }}>{T(ar, en)}</legend>
            <div className="grid g3" style={{ alignItems: 'end' }}>
              {num(p.portrait[k], (v) => setPort(k, v), T('سعر الباقة', 'Package price'))}
              {num(p.portrait.fees[k].person, (v) => setFee(k, 'person', v), T('كل شخص إضافي', 'Each extra person'))}
              {k === 'full'
                ? <Lbl label={T('خلفية مرسومة', 'Drawn background')}><input className="in" disabled value={T('مشمولة في السعر', 'Included in the price')} /></Lbl>
                : num(p.portrait.fees[k].background, (v) => setFee(k, 'background', v), T('خلفية مرسومة', 'Drawn background'))}
            </div>
          </fieldset>))}
        <div className="grid g3">{num(p.portrait.rushPct, (v) => setPort('rushPct', v), T('الاستعجال %', 'Rush %'), T('نسبة تُضاف على السعر', 'Percent added to the price'))}</div>
      </section>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('نصوص الأسعار', 'Price notes')}</h2>
        <Bi label={T('المواقع والتطبيقات', 'Websites and apps')} value={p.texts?.tech} onChange={(v) => setP((x) => ({ ...x, texts: { ...x.texts, tech: v } }))} />
        <Bi label={T('التصميم الجرافيكي', 'Graphic design')} value={p.texts?.design} onChange={(v) => setP((x) => ({ ...x, texts: { ...x.texts, design: v } }))} /></section>
    </div>
  );
}
