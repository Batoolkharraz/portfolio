import { waDigits } from '../data/countries.js';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useConfig } from '../hooks.jsx';
import { getStore } from '../data/index.js';

const STAGES = [['new', 'جديد'], ['progress', 'قيد التنفيذ'], ['ready', 'جاهز'], ['delivered', 'تم التسليم']];

export function Tracker({ status }) {
  const { t } = useLang(); const cur = Math.max(0, STAGES.findIndex(([k]) => k === status));
  return (
    <ol className="trk" style={{ listStyle: 'none', padding: 0, margin: '12px 0' }}>
      {STAGES.map(([k, l], i) => <li key={k} className="row" style={{ gap: 8, flexWrap: 'nowrap', flex: i < 3 ? 1 : 'none' }}><span className={'dot' + (i < cur ? ' done' : i === cur ? ' cur' : '')} aria-current={i === cur ? 'step' : undefined}>{i < cur ? '✓' : i + 1}</span><span style={{ fontWeight: 800 }}>{t(l)}</span>{i < 3 && <span className="ln" />}</li>)}
    </ol>
  );
}

export default function Confirm() {
  const { code } = useParams(); const { t } = useLang(); const { settings } = useConfig();
  const [q, setQ] = useState(code); const [res, setRes] = useState(undefined); const [busy, setBusy] = useState(false);
  const wa = waDigits(settings.whatsapp) ? `https://wa.me/${waDigits(settings.whatsapp)}?text=${encodeURIComponent(code)}` : null;
  const look = async (e) => { e.preventDefault(); setBusy(true); try { const st = await getStore(); setRes(await st.trackCode(q)); } catch { setRes(null); } setBusy(false); };
  const copy = () => navigator.clipboard?.writeText(code);
  return (
    <main className="wrap page">
      <section className="paper card" style={{ padding: 26 }}>
        <div className="row" style={{ gap: 14, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <span className="icobox" style={{ background: '#BFE8B8', width: 54, height: 54 }}><Icon n="check" s={30} /></span>
          <div><h1 className="h1" style={{ fontSize: 'clamp(32px,5vw,48px)' }}>{t('وصلني طلبك، شكرًا!')}</h1><p style={{ fontWeight: 700, margin: '6px 0 0' }}>{t('سأراجع التفاصيل وأتواصل معكِ على واتساب لتأكيد الطلب والسعر وموعد التسليم.')}</p></div>
        </div>
        <div className="note" style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <div style={{ flex: 1 }}><div className="small">{t('رمز طلبك (احتفظي به)')}</div><div dir="ltr" style={{ fontFamily: 'var(--display)', fontSize: 34, letterSpacing: '.04em' }}>{code}</div></div>
          <button type="button" className="btn sm" onClick={copy}><Icon n="copy" s={16} /></button>
          {wa ? <a className="btn green" href={wa} target="_blank" rel="noreferrer"><Icon n="chat" s={18} />{t('أرسلي الرمز لي على واتساب')}</a> : null}
          <L className="btn" to="/shop">{t('العودة للمطبوعات')}</L>
        </div>
      </section>
      <section className="sec grid g3">
        {[['١', 'أتواصل معكِ', 'لأؤكد التفاصيل والسعر.'], ['٢', 'أجهّز طلبك', 'وأحدّث حالته هنا.'], ['٣', 'التسليم', 'توصيل أو استلام، كما اتفقنا.']].map(([n, h, p]) => (
          <div key={n} className="paper card"><span className="pill yellow">{n}</span><h3 style={{ marginTop: 8 }}>{t(h)}</h3><div className="muted" style={{ fontWeight: 600 }}>{t(p)}</div></div>))}
      </section>
      <section className="sec paper card" style={{ padding: 22 }}>
        <h2 className="h2" style={{ fontSize: 30 }}>{t('تابعي حالة طلبك')}</h2>
        <form className="row" onSubmit={look} style={{ marginTop: 12 }}>
          <label className="field" style={{ flex: 1, minWidth: 220 }}><span>{t('رمز الطلب')}</span><input className="in" dir="ltr" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button className="btn yellow" type="submit" disabled={busy} style={{ alignSelf: 'flex-end' }}>{t('اعرضي الحالة')}</button>
        </form>
        {res === null && <div className="err" role="alert" style={{ marginTop: 10 }}>{t('لم أجد طلبًا بهذا الرمز.')}</div>}
        {res && <><Tracker status={res.status} /><div style={{ fontWeight: 700 }}>{t('الحالة الآن')}: {t(STAGES.find(([k]) => k === res.status)?.[1] || 'جديد')}</div></>}
        {res === undefined && <Tracker status="new" />}
      </section>
    </main>
  );
}
