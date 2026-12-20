import { useState, useRef, useEffect } from 'react';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero, Field, ImageDrop, useSubmitRequest, NoOrders, PhoneField } from '../components/ui.jsx';
import { normalizePhone, DEFAULT_CC } from '../data/countries.js';
import { useData, useConfig } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';
import { isExample } from '../data/cats.js';

const PK = [['face', 'وجه', 'وجه وكتفان', ['نسخة رقمية عالية الدقة', 'تعديل واحد بعد السكتش'], 'pink'], ['half', 'نصف جسم', 'من الرأس حتى الخصر', ['خلفية بسيطة بلون', 'تعديلان بعد السكتش'], 'yellow'], ['full', 'جسم كامل', 'الشخص كاملًا', ['خلفية مرسومة', 'تعديلان بعد السكتش'], 'green']];

// Examples slider: as many drawings as you add, swipe or use the arrows
function Slider({ label, children }) {
  const { t, lang } = useLang(); const ref = useRef(null); const [at, setAt] = useState({ start: true, end: true });
  const measure = () => { const el = ref.current; if (!el) return; const x = Math.abs(el.scrollLeft); setAt({ start: x < 8, end: x + el.clientWidth >= el.scrollWidth - 8 }); };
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

export default function Portraits() {
  const { t, tx, lang } = useLang(); const { prices } = useConfig(); const P = prices.portrait;
  const { data } = useData((st) => st.artworks.list(), []);
  const shown = (data || []).filter((a) => a.visible !== false);
  const examples = shown.some(isExample) ? shown.filter(isExample) : shown;
  const [f, setF] = useState({ name: '', cc: DEFAULT_CC, whatsapp: '', city: '', deadline: '', desc: '', print: false, pkg: 'half', people: 1, bg: false });
  const [imgs, setImgs] = useState([]); const [err, setErr] = useState({});
  const [st, submit] = useSubmitRequest('portrait');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  // final price = package + extra people + painted background (the full body package already has a painted background)
  const extra = Math.max(0, f.people - 1); const bgIncluded = f.pkg === 'full'; const bgOn = bgIncluded || f.bg;
  const rows = [[`${t('الباقة')}: ${t(PK.find((x) => x[0] === f.pkg)[1])}`, P[f.pkg]]];
  if (extra) rows.push([`${t('أشخاص إضافيون')} × ${extra}`, extra * P.person]);
  if (f.bg && !bgIncluded) rows.push([t('خلفية مرسومة'), P.background]);
  const est = rows.reduce((a, r) => a + r[1], 0);
  const go = (e) => {
    e.preventDefault(); const er = {};
    if (!f.name.trim()) er.name = t('اكتبي اسمك');
    if (!normalizePhone(f.cc, f.whatsapp)) er.whatsapp = t('اكتبي رقم واتساب صحيحًا');
    if (!imgs.length) er.imgs = t('أضيفي صورة واحدة على الأقل');
    setErr(er); if (Object.keys(er).length) return;
    submit({ customer: { name: f.name.trim(), whatsapp: normalizePhone(f.cc, f.whatsapp), city: f.city.trim() }, images: imgs, estimate: est,
      data: { package: f.pkg, people: f.people, background: bgOn ? (bgIncluded ? 'painted (included)' : 'painted') : '', wantPrint: f.print, deadline: f.deadline, description: f.desc } });
  };
  return (
    <main className="wrap">
      <Hero title={t('بورتريه برسمتي')} text={t('أرسلي صورة، وأرسمها لكِ بألواني: شخص، ثنائي، عائلة أو طفل. نسخة رقمية جاهزة، ومعها نسخة مطبوعة إن أردتِ.')} color="#FFD76A"
        actions={<><a className="btn pink" href="#order"><Icon n="brush" s={18} />{t('اطلبي الآن')}</a><a className="btn" href="#examples"><Icon n="eye" s={18} />{t('شاهدي الأمثلة')}</a></>}
        art={<div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>{examples.slice(0, 3).map((a, i) => <img key={a.id} src={img(a.image, 300)} alt="" style={{ width: 'clamp(84px,27vw,130px)', aspectRatio: '130/170', objectFit: 'cover', borderRadius: 12, border: '2px solid #26324F', transform: `rotate(${[-5, 2, 6][i]}deg)`, boxShadow: 'var(--shadow)' }} />)}</div>} />
      <section id="examples" className="sec"><h2 className="h2">{t('أمثلة من رسوماتي')}</h2>
        <Slider label={t('أمثلة من رسوماتي')}>{examples.map((a) => <figure key={a.id} style={{ margin: 0, flex: '0 0 clamp(190px, 22%, 270px)', scrollSnapAlign: 'start' }} className="paper"><img src={img(a.image, 500)} alt={tx(a.title)} loading="lazy" style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', display: 'block', borderRadius: '18px 18px 0 0' }} /><figcaption style={{ padding: '8px 12px', fontWeight: 800 }}>{lang === 'en' ? 'Portrait: ' : 'بورتريه '}{tx(a.title)}</figcaption></figure>)}</Slider></section>
      <section className="sec"><h2 className="h2">{t('الباقات والأسعار')}</h2><div className="muted" style={{ fontWeight: 700 }}>{t('الأسعار هنا أمثلة افتراضية. تغيّرينها من لوحة التحكم في أي وقت.')}</div>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {PK.map(([k, h, sub, li, c]) => (
            <div key={k} className="paper card stack"><div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ fontSize: 30 }}>{t(h)}</h3><span className={'pill ' + c}>{t('من')} {money(P[k])}</span></div>
              <div style={{ fontWeight: 700 }}>{t(sub)}</div>{li.map((x) => <div key={x} className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><Icon n="check" s={18} c="#2F8A47" /><span style={{ fontWeight: 600 }}>{t(x)}</span></div>)}
              <a href="#order" className="btn yellow" onClick={() => setF((x) => ({ ...x, pkg: k }))}>{t('اختاري هذه الباقة')}</a></div>))}
        </div>
        <div className="row" style={{ gap: 8, marginTop: 14 }}>{[`${t('شخص إضافي: +₪60').replace('60', P.person)}`, `${t('خلفية مرسومة: +₪30').replace('30', P.background)}`, `${t('استعجال: +25%').replace('25', P.rushPct)}`, t('نسخة مطبوعة: حسب المقاس من صفحة المطبوعات')].map((x) => <span key={x} className="pill">{x}</span>)}</div></section>
      <section className="sec grid g4 keep2">
        {[['١', 'ترسلين الصورة', 'ومعها وصف قصير وموعد التسليم.'], ['٢', 'أرسل لكِ سكتش', 'لتوافقي عليه قبل التلوين.'], ['٣', 'التلوين والتسليم', 'أرسل لكِ الرسمة النهائية.'], ['٤', 'نسخة مطبوعة اختيارية', 'نختار المقاس ونرتّب التوصيل.']].map(([n, h, p]) => (
          <div key={n} className="paper card"><span className="pill yellow">{lang === 'en' ? n.replace('١', '1').replace('٢', '2').replace('٣', '3').replace('٤', '4') : n}</span><h3 style={{ fontSize: 22, marginTop: 8 }}>{t(h)}</h3><div className="muted" style={{ fontWeight: 600 }}>{t(p)}</div></div>))}
      </section>
      <section id="order" className="sec grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 20, alignItems: 'start' }}>
        <form className="paper card" onSubmit={go} noValidate style={{ padding: 22 }}>
          <h2 className="h2" style={{ marginBottom: 12 }}>{t('اطلبي بورتريه')}</h2><NoOrders flag="acceptingPortraits" />
          <div className="form">
            <Field label={t('الاسم')} error={err.name}><input className="in" value={f.name} onChange={set('name')} placeholder={t('اسمك')} autoComplete="name" /></Field>
            <PhoneField label={t('رقم الواتساب')} cc={f.cc} onCc={(v) => setF({ ...f, cc: v })} value={f.whatsapp} onChange={(v) => setF({ ...f, whatsapp: v })} error={err.whatsapp} />
            <Field label={t('المدينة')}><input className="in" value={f.city} onChange={set('city')} placeholder={t('نابلس')} /></Field>
            <Field label={t('موعد التسليم المطلوب')}><input className="in" type="date" value={f.deadline} onChange={set('deadline')} /></Field>
            <ImageDrop label={t('صور المرجع')} hint={t('اسحبي الصور هنا أو اضغطي لاختيارها (حتى 5 صور)')} value={imgs} onChange={setImgs} max={5} />
            {err.imgs && <div className="err full" role="alert">{err.imgs}</div>}
            <Field label={t('وصف وملاحظات')} full><textarea className="in" value={f.desc} onChange={set('desc')} placeholder={t('مثلًا: الملابس، الخلفية، الألوان التي تحبينها')} /></Field>
            <label className="full row" style={{ fontWeight: 700, gap: 10, flexWrap: 'nowrap' }}><input type="checkbox" checked={f.print} onChange={set('print')} style={{ width: 22, height: 22 }} />{t('أريد نسخة مطبوعة أيضًا')}</label>
            <div className="full row"><button className="btn pink" type="submit" disabled={st.busy}><Icon n="check" s={18} />{t('أرسلي الطلب')}</button>{st.error && <span className="err" role="alert">{t('حدث خطأ. جرّبي مرة أخرى.')}</span>}</div>
            <div className="full small muted" style={{ fontWeight: 700 }}>{t('سأتواصل معكِ لتأكيد السعر. الدفع نقدًا عند الاستلام.')}</div>
          </div>
        </form>
        <aside className="paper card stack" style={{ position: 'sticky', top: 12, background: 'linear-gradient(#FFF1C9,#FFE189)' }}>
          <h3 style={{ fontSize: 26 }}>{t('احسبي سعر بورتريهك')}</h3>
          <Field label={t('الباقة')}><select className="in" value={f.pkg} onChange={set('pkg')}>{PK.map(([k, h]) => <option key={k} value={k}>{t(h)} · {money(P[k])}</option>)}</select></Field>
          <div className="stack" style={{ gap: 6 }}>
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}><b>{t('عدد الأشخاص')}</b>
              <div className="step"><button type="button" aria-label={t('أقل')} onClick={() => setF({ ...f, people: Math.max(1, f.people - 1) })}>−</button><b aria-live="polite">{f.people}</b><button type="button" aria-label={t('أكثر')} onClick={() => setF({ ...f, people: Math.min(10, f.people + 1) })}>+</button></div></div>
            <div className="small muted" style={{ fontWeight: 700 }}>{t('كل شخص إضافي')}: +{money(P.person)}</div>
          </div>
          <label className="row" style={{ fontWeight: 800, gap: 10, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <input type="checkbox" checked={bgOn} disabled={bgIncluded} onChange={(e) => setF({ ...f, bg: e.target.checked })} style={{ width: 22, height: 22, marginTop: 2 }} />
            <span>{t('أضيفي خلفية مرسومة')} {bgIncluded ? <span className="pill green">{t('مشمولة في هذه الباقة')}</span> : <span className="muted">(+{money(P.background)})</span>}</span></label>
          <div className="stack" style={{ gap: 4, borderTop: '2px dashed rgba(38,50,79,.35)', paddingTop: 10 }}>
            {rows.map(([l, v]) => <div key={l} className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', fontWeight: 700 }}><span>{l}</span><span>{money(v)}</span></div>)}
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', marginTop: 6 }}><span style={{ fontWeight: 800, fontSize: 18 }}>{t('السعر النهائي')}</span><span className="price" aria-live="polite">{money(est)}</span></div>
          </div>
          <div className="small" style={{ fontWeight: 700 }}>{t('أؤكد لكِ السعر على واتساب بعد رؤية الصور، قبل أن أبدأ الرسم.')}</div>
        </aside>
      </section>
    </main>
  );
}
