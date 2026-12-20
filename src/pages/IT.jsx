import { useState } from 'react';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';

const TICKETS = [
  ['#001', 'هندسة الحاسوب · جامعة النجاح', '2019 – 2024', 'المشكلة: أريد أن أفهم كيف تعمل الحواسيب من الداخل. الحل: خمس سنوات ومشروع تخرج اسمه Marham.', 'محلولة', 'done', 'sky'],
  ['#002', 'دورة Full Stack · Knowledge Academy', '2022 – 2023', 'المشكلة: الموقع يعمل عندي أنا فقط. الحل: تعلّمت كيف يُنشر الموقع للجميع.', 'محلولة', 'done', 'pink'],
  ['#003', 'مساعدة مدرّب · zaina course', 'أبريل 2022 – أبريل 2024', 'الطلاب يسألون وأنا أجيب. (الجواب في الغالب: جرّبي إعادة التشغيل.)', 'محلولة', 'done', 'yellow'],
  ['#004', 'متدرّبة · MaxFlow', 'أغسطس – نوفمبر 2024', 'وحدة الخدمة والإصلاح في ERPNext.', 'محلولة بتميّز', 'done', 'green'],
  ['#005', 'مطوّرة Full Stack · MaxFlow', 'نوفمبر 2024 – الآن', 'تطبيقات Flutter، تطبيق مخزون ومتجر إلكتروني، تكامل Google Wallet، وقيادة فريق ERP صغير.', 'جارية', 'open', 'pink'],
];
const TOOLS = [['Python', 'pink'], ['JavaScript', 'yellow'], ['Node.js', 'green'], ['Dart', 'sky'], ['SQL', 'pink'], ['HTML / CSS', 'yellow'], ['React', 'green'], ['Vue', 'sky'], ['Flutter', 'pink'], ['Frappe / ERPNext', 'yellow'], ['Express', 'green'], ['MongoDB', 'sky'], ['MariaDB / MySQL', 'pink'], ['Firebase', 'yellow'], ['Git', 'green'], ['Postman', 'sky'], ['Linux', 'pink']];

export default function IT() {
  const { t } = useLang();
  const [flt, setFlt] = useState('all');
  const shown = TICKETS.filter((x) => flt === 'all' || x[5] === flt || (flt === 'mine' && false));
  const Side = ({ k, children }) => <button type="button" className={'chip' + (flt === k ? ' on' : '')} style={{ justifyContent: 'flex-start', borderRadius: 10, height: 36 }} onClick={() => setFlt(k)} aria-pressed={flt === k}>{children}</button>;
  return (
    <main className="wrap">
      <Hero title={t('خبرتي في الـ IT')} text={t('مطوّرة Full Stack، أحب التطبيقات والأنظمة التي تبقى شغّالة. هنا مساري مرتّبًا كتذاكر دعم، ولكل تذكرة قصة.')}
        actions={<><L className="btn pink" to="/tech"><Icon n="code" s={18} />{t('مشاريعي')}</L><L className="btn" to="/about"><Icon n="user" s={18} />{t('من أنا والسيرة')}</L></>}
        art={<svg width="210" height="130" viewBox="0 0 210 130"><rect x="34" y="10" width="142" height="92" rx="8" fill="#3A4570" stroke="#1F2842" strokeWidth="4" /><rect x="42" y="18" width="126" height="76" rx="4" fill="#FFF7E6" /><path d="M52 34h60M52 48h80M52 62h50" stroke="#26324F" strokeWidth="5" strokeLinecap="round" /><circle cx="140" cy="68" r="12" fill="#FFD76A" stroke="#26324F" strokeWidth="3" /><path d="M10 108h190l-12 14H22z" fill="#C7D2EE" stroke="#1F2842" strokeWidth="3" /></svg>} />
      <section className="sec paper" style={{ overflow: 'hidden' }}>
        <div className="row" style={{ background: 'linear-gradient(#FAB6C6,#F29AB0)', padding: '8px 16px', borderBottom: 'var(--line)', gap: 8 }}>
          {['#FF6B6B', '#FFD76A', '#7ED58E'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c, border: '1.5px solid #26324F' }} />)}<b>{t('تذاكري')}</b></div>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          <aside style={{ width: 220, flex: 'none', padding: 16, background: '#FFD76A', borderInlineEnd: 'var(--line)' }} className="stack">
            <div style={{ fontFamily: 'var(--display)', fontSize: 26 }}>{t('مكتب الدعم')}</div>
            <Side k="all">{t('كل التذاكر (5)')}</Side><Side k="done">{t('محلولة (4)')}</Side><Side k="open">{t('جارية (1)')}</Side>
          </aside>
          <div style={{ flex: 1, minWidth: 280, padding: 20 }} className="stack">
            <h2 className="h2" style={{ fontSize: 30 }}>{t('كل وظيفة تذكرة، وكل تذكرة لها قصة')}</h2>
            {shown.map(([id, h, d, p, s, , c]) => (
              <article key={id} className="paper card" style={{ boxShadow: '0 4px 0 rgba(38,50,79,.25)' }}>
                <div className="row" style={{ gap: 10 }}><span className={'pill ' + c}>{id}</span><b style={{ fontSize: 18, flex: 1 }}>{t(h)}</b><span className="pill">{t(d)}</span><span className={'pill ' + (s === 'جارية' ? 'yellow' : 'green')}>{t(s)}</span></div>
                <div style={{ fontWeight: 600, marginTop: 6 }}>{t(p)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="sec grid g2">
        <div className="paper card"><h3>{t('أدواتي')}</h3><div className="row" style={{ gap: 8, marginTop: 10 }}>{TOOLS.map(([x, c]) => <span key={x} className={'pill ' + c}>{x}</span>)}</div><div style={{ fontWeight: 700, marginTop: 12 }}>{t('اللغات: العربية (لغتي الأم) · الإنجليزية (متقدمة)')}</div></div>
        <pre dir="ltr" style={{ margin: 0, padding: 20, borderRadius: 20, background: '#1F2842', color: '#CFE6FF', fontSize: 14, lineHeight: 1.7, overflow: 'auto', border: 'var(--line)' }}>{'$ sudo make me a coffee\nPermission denied. Ask the boss.\n$ git commit -m "fixed it (probably)"\n[main 4f2a1c9] fixed it (probably)\n$ _'}</pre>
      </section>
      <section className="sec paper card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', background: 'linear-gradient(#FFF1C9,#FFE189)' }}>
        <div style={{ flex: 1, minWidth: 220 }}><b style={{ fontFamily: 'var(--display)', fontSize: 28 }}>{t('عندك مشروع؟')}</b><div style={{ fontWeight: 700 }}>{t('مواقع صغيرة ومتوسطة وتطبيقات. نتفق على السعر حسب المشروع.')}</div></div>
        <div className="row"><L className="btn yellow" to="/tech"><Icon n="code" s={18} />{t('مشاريعي')}</L><L className="btn pink" to="/tech#quote"><Icon n="check" s={18} />{t('اطلبي عرض سعر')}</L></div>
      </section>
    </main>
  );
}
