import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLang, L, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData, useConfig, useCart, printPrice, sizeArea, customPrice, TEXT_FROM, CUSTOM_MIN, CUSTOM_MAX } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';
import { catAr } from '../data/cats.js';

export default function Print() {
  const { id } = useParams(); const { t, tx } = useLang(); const { prices } = useConfig(); const cart = useCart();
  const art = useData((st) => st.artworks.get(id), [id]);
  const all = useData((st) => st.artworks.list(), []);
  const [sizeId, setSizeId] = useState('a4'); const [qty, setQty] = useState(1); const [added, setAdded] = useState(false);
  const [w, setW] = useState(''); const [h, setH] = useState(''); const [note, setNote] = useState('');
  const a = art.data;
  if (art.loading) return <div className="wrap page" aria-busy="true" />;
  if (!a) return <main className="wrap page"><h1 className="h1">404</h1><L className="btn" to="/shop">{t('المطبوعات')}</L></main>;
  const sizes = prices.printSizes; const isCustom = sizeId === 'custom';
  const cw = Number(w); const ch = Number(h); const okDim = (n) => n >= CUSTOM_MIN && n <= CUSTOM_MAX;
  const validCustom = okDim(cw) && okDim(ch);
  const size = isCustom
    ? { id: `custom-${cw}x${ch}`, label: { ar: 'مقاس خاص', en: 'Custom size' }, dims: { ar: `${w || '؟'}×${h || '؟'} سم`, en: `${w || '?'}×${h || '?'} cm` } }
    : (sizes.find((s) => s.id === sizeId) || sizes[0]);
  const unit = isCustom ? (validCustom ? customPrice(prices, cw, ch) : 0) : printPrice(a, size); const total = unit * qty;
  const canText = (isCustom ? (validCustom ? cw * ch : 0) : sizeArea(size)) >= TEXT_FROM;
  const add = () => {
    if (isCustom && !validCustom) return;
    cart.add({ artId: a.id, title: a.title, image: a.image, sizeId: size.id, size: size.label, dims: size.dims, price: unit, qty, custom: isCustom, note: canText ? note.trim() : '' }); setAdded(true);
  };
  const others = (all.data || []).filter((x) => x.id !== a.id && x.visible !== false && x.sellAsPrint !== false).slice(0, 5);
  return (
    <main className="wrap page">
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 30, alignItems: 'start' }}>
        <div className="paper card"><img className="art-img" src={img(a.image, 1000)} alt={tx(a.title)} style={{ maxHeight: 620, objectFit: 'contain', background: '#fff' }} /></div>
        <div className="stack">
          <nav aria-label="breadcrumb" className="small" style={{ fontWeight: 700 }}><L to="/shop">{t('المطبوعات')}</L> / <span>{t(catAr(a))}</span></nav>
          <h1 className="h1" style={{ fontSize: 'clamp(34px,5vw,52px)' }}>{tx(a.title)}</h1>
          <div className="row"><span className="pill pink">{t(catAr(a))}</span><span className="pill yellow">{t('رسمة رقمية')}</span></div>
          <p style={{ fontWeight: 700, margin: 0 }}>{t('رسمة رقمية أصلية. اختاري المقاس الذي يناسب المكان، وأضيفيها إلى طلبك.')}</p>
          <div className="paper card stack">
            <b>{t('اختاري المقاس')}</b>
            <div className="sizes" role="radiogroup" aria-label={t('اختاري المقاس')}>
              {sizes.map((s) => <button key={s.id} role="radio" aria-checked={s.id === size.id} type="button" className={'size' + (s.id === size.id ? ' on' : '')} onClick={() => { setSizeId(s.id); setAdded(false); }}><span>{tx(s.label)}</span><small>{tx(s.dims)}</small><b>{money(printPrice(a, s))}</b></button>)}
              <button role="radio" aria-checked={isCustom} type="button" className={'size' + (isCustom ? ' on' : '')} onClick={() => { setSizeId('custom'); setAdded(false); }}><span>{t('مقاس خاص')}</span><small>{t('العرض × الارتفاع')}</small><b>{t('حسب المقاس')}</b></button>
            </div>
            {isCustom && (
              <div className="stack" style={{ gap: 8 }}>
                <div className="grid g2" style={{ gap: 10 }}>
                  <label className="field"><span>{t('العرض (سم)')}</span><input className="in" type="number" inputMode="decimal" dir="ltr" min={CUSTOM_MIN} max={CUSTOM_MAX} value={w} onChange={(e) => { setW(e.target.value); setAdded(false); }} placeholder="40" /></label>
                  <label className="field"><span>{t('الارتفاع (سم)')}</span><input className="in" type="number" inputMode="decimal" dir="ltr" min={CUSTOM_MIN} max={CUSTOM_MAX} value={h} onChange={(e) => { setH(e.target.value); setAdded(false); }} placeholder="60" /></label>
                </div>
                <div className={'small' + ((w || h) && !validCustom ? ' err' : ' muted')} style={{ fontWeight: 700 }} role={(w || h) && !validCustom ? 'alert' : undefined}>{(w || h) && !validCustom ? t('اكتبي مقاسًا بين 5 و200 سم لكل جهة.') : t('اكتبي المقاس الذي تريدينه بالسنتيمتر. السعر تقريبي وأؤكده لكِ على واتساب قبل التنفيذ.')}</div>
              </div>)}
            {canText
              ? <label className="field"><span>{t('جملة أو نص على البوستر (اختياري)')}</span><input className="in" maxLength={120} value={note} onChange={(e) => { setNote(e.target.value); setAdded(false); }} placeholder={t('مثلًا: اسم، تاريخ أو جملة تحبينها')} /><small className="muted" style={{ fontWeight: 700 }}>{note.length}/120</small></label>
              : <div className="small muted" style={{ fontWeight: 700 }}>{t('إضافة جملة أو نص على الرسمة متاحة من مقاس A4 وما فوق.')}</div>}
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div className="step"><b>{t('الكمية')}</b><button type="button" aria-label={t('أقل')} onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b aria-live="polite" style={{ minWidth: 24, textAlign: 'center' }}>{qty}</b><button type="button" aria-label={t('أكثر')} onClick={() => setQty(Math.min(50, qty + 1))}>+</button></div>
              <div style={{ textAlign: 'end' }}><div className="small muted" style={{ fontWeight: 700 }}>{tx(size.label)} · {tx(size.dims)}</div><div className="price">{isCustom && !validCustom ? '—' : money(total)}</div>{isCustom && validCustom && <div className="small" style={{ fontWeight: 700 }}>{t('سعر تقريبي')}</div>}</div>
            </div>
          </div>
          <div className="row"><button type="button" className="btn pink" onClick={add} disabled={isCustom && !validCustom}><Icon n="cart" s={18} />{t('أضيفي إلى طلبي')}</button><L className="btn" to="/shop">{t('تابعي التصفح')}</L>{added && <L className="btn yellow" to="/order"><Icon n="check" s={18} />{t('طلبي')} ({cart.count})</L>}</div>
          <div className="row small" style={{ fontWeight: 700, gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}><Icon n="truck" s={20} />{t('الدفع نقدًا عند الاستلام. بعد إرسال الطلب أتواصل معكِ لتأكيد التفاصيل والتسليم.')}</div>
        </div>
      </div>
      <section className="sec"><h2 className="h2">{t('رسمات أخرى')}</h2>
        <div className="grid g4 keep2" style={{ marginTop: 16, gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))' }}>
          {others.map((o) => <L key={o.id} to={`/shop/${o.id}`} className="paper lift2" style={{ overflow: 'hidden', display: 'block' }}><img src={img(o.image, 400)} alt={tx(o.title)} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} /></L>)}
        </div></section>
    </main>
  );
}
