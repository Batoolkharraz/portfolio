import { useState } from 'react';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import { useConfig, useData } from '../hooks.jsx';
import { ProjectModal, Thumb, tagsOf } from '../components/Projects.jsx';
import { MAIN_APP, techList, picturesOf, webLink } from '../data/projects.js';
import { img } from '../data/cloudinary.js';

const PKGS = [
  ['موقع تعريفي', 'صفحة أو عدة صفحات تعرّف بك وبعملك.', ['تصميم يناسب هويتك', 'يعمل على الموبايل والكمبيوتر', 'نموذج تواصل']],
  ['موقع عرض المنتجات', 'كل منتج بصورته وسعره، وتضيف أنت الجديد بنفسك.', ['لوحة تحكم لإضافة المنتجات', 'تصنيفات وبحث', 'أسعار قابلة للتعديل']],
  ['موقع يستقبل الطلبات', 'الزبون يختار ويطلب، وتصلك الطلبات في لوحة واحدة.', ['سلة وطلب، والدفع نقدًا عند الاستلام', 'إدارة حالة الطلب', 'إشعار بالطلبات الجديدة']],
];
const FEATS = ['قوائم أسعار حسب الدور', 'إسناد الطلبات للفنيين', 'لوحة تحكم للمدير', 'تقارير مبيعات وتصدير Excel', 'إشعارات للزبائن', 'عربي وإنجليزي وعبري بدعم RTL', 'رفع الصور عبر Cloudinary', 'حماية من تصوير الشاشة'];

export default function Tech() {
  const { t, tx } = useLang(); const { prices } = useConfig();
  const works = useData((st) => st.works.list(), []);
  const all = techList(works.data);
  const main = all.find((w) => w.id === MAIN_APP.id);
  const others = all.filter((w) => w.id !== MAIN_APP.id && w.visible !== false);
  const shots = picturesOf(main); const mainUrl = webLink(main.url);
  const [open, setOpen] = useState(null); // { work, start }
  return (
    <main className="wrap">
      <Hero title={t('أبني مواقع وتطبيقات')} text={t('مواقع صغيرة ومتوسطة تعرض منتجاتك وأسعارها وتستقبل الطلبات، وتطبيقات Flutter كاملة. أنا مطوّرة Full Stack.')}
        actions={<><a className="btn pink" href="#quote"><Icon n="code" s={18} />{t('اطلب عرض سعر')}</a><a className="btn" href="#apps"><Icon n="eye" s={18} />{t('مواقعي وتطبيقاتي')}</a><L className="btn yellow" to="/it"><Icon n="list" s={18} />{t('خبرتي في الـ IT')}</L></>}
        art={<pre dir="ltr" style={{ margin: 0, width: 250, padding: '30px 18px 18px', borderRadius: 16, background: '#1F2842', color: '#CFE6FF', border: '2px solid #26324F', fontSize: 14, lineHeight: 1.6, position: 'relative', boxShadow: 'var(--shadow)' }}>
          <span style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 22, background: '#F4A3B5', borderRadius: '14px 14px 0 0' }} />
          <span style={{ color: '#FFD76A' }}>const</span> site = {'{'}{'\n'}{'  '}orders: <span style={{ color: '#BFE8B8' }}>true</span>,{'\n'}{'  '}items: <span style={{ color: '#F9B3C4' }}>"with prices"</span>,{'\n'}{'  '}mobile: <span style={{ color: '#F9B3C4' }}>"first"</span>{'\n'}{'}'}</pre>} />
      <section className="sec"><h2 className="h2">{t('مواقع بالطلب')}</h2><div className="muted" style={{ fontWeight: 700 }}>{t('نتفق على التفاصيل والسعر معًا حسب حجم موقعك.')}</div>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {PKGS.map(([h, p, li]) => (
            <div key={h} className="paper card stack"><h3>{t(h)}</h3><div className="muted" style={{ fontWeight: 600 }}>{t(p)}</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack">{li.map((x) => <li key={x} className="row" style={{ gap: 8, alignItems: 'flex-start', flexWrap: 'nowrap' }}><Icon n="check" s={18} c="#2F8A47" /><span style={{ fontWeight: 600 }}>{t(x)}</span></li>)}</ul>
              <span className="pill yellow" style={{ alignSelf: 'flex-start' }}>{tx(prices.texts.tech)}</span></div>
          ))}
        </div></section>
      <section id="apps" className="sec"><h2 className="h2">{t('مواقعي وتطبيقاتي')}</h2>
        {main.visible !== false && <article className="paper card" style={{ marginTop: 16, display: 'flex', gap: 22, flexWrap: 'wrap' }}>
          <div style={{ width: 230, flex: 'none' }} className="stack">
            {shots.length === 0 ? <><div className="ph" style={{ minHeight: 240 }}>{t('لقطات شاشة تطبيق تشتوش')}</div><div className="grid g2"><div className="ph" style={{ minHeight: 70 }}>{t('شاشة')}</div><div className="ph" style={{ minHeight: 70 }}>{t('شاشة')}</div></div></>
              : <><Thumb work={main} ratio="3/4" onOpen={() => setOpen({ work: main })} />
                {shots.length > 1 && <div className="grid g2 keep2" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>{shots.slice(1, 3).map((p, k) => <button key={k} type="button" className="pm-thumb" style={{ aspectRatio: '1' }} aria-label={`${t('عرض التفاصيل')} ${k + 2}`} onClick={() => setOpen({ work: main, start: k + 1 })}><img src={img(p, 120)} alt="" loading="lazy" /></button>)}</div>}</>}
          </div>
          <div style={{ flex: 1, minWidth: 260 }} className="stack">
            <div className="row"><h3 style={{ fontSize: 34 }}>{tx(main.title)}</h3><span className="pill yellow">{t('تطبيق أثاث')}</span></div>
            <div style={{ fontWeight: 700, whiteSpace: 'pre-line' }}>{tx(main.desc)}</div>
            <ul className="grid g2" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 8 }}>{FEATS.map((x) => <li key={x} className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}><Icon n="check" s={18} c="#2F8A47" /><span style={{ fontWeight: 600 }}>{t(x)}</span></li>)}</ul>
            <div className="row" style={{ gap: 8 }}><span className="pill pink">Flutter</span><span className="pill green">Node.js / Express</span><span className="pill yellow">Firebase Firestore + Auth</span><span className="pill sky">Cloudinary</span></div>
            <div className="row">{mainUrl && <a className="btn pink" href={mainUrl} target="_blank" rel="noreferrer"><Icon n="eye" s={18} />{t('زيارة الرابط')}</a>}<span className="btn" aria-disabled="true" style={{ opacity: .6 }}><Icon n="code" s={18} />{t('الكود: الواجهة')}</span><span className="btn" aria-disabled="true" style={{ opacity: .6 }}><Icon n="code" s={18} />{t('الكود: الخادم')}</span></div>
          </div>
        </article>}
        <div className="grid g4" style={{ marginTop: 18 }}>
          {others.map((w) => (
            <div key={w.id} className="paper card stack">
              <Thumb work={w} emptyText={t('صورة التطبيق')} onOpen={() => setOpen({ work: w })} />
              <h3>{tx(w.title)}</h3><div className="muted" style={{ fontWeight: 600 }}>{tx(w.desc)}</div>
              <div className="row" style={{ gap: 6 }}>{tagsOf(w).map((x) => <span key={x} className={'pill ' + (w.color || 'sky')}>{t(x)}</span>)}</div>
              {webLink(w.url) && <a className="btn sm" style={{ alignSelf: 'flex-start' }} href={webLink(w.url)} target="_blank" rel="noreferrer"><Icon n="eye" s={16} />{t('زيارة الرابط')}</a>}
            </div>
          ))}
        </div>
        {open && <ProjectModal work={open.work} start={open.start} onClose={() => setOpen(null)} />}
      </section>
      <section className="sec paper card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', background: 'linear-gradient(#FFF1C9,#FFE189)' }}>
        <Icon n="list" s={36} /><div style={{ flex: 1, minWidth: 220 }}><b style={{ fontFamily: 'var(--display)', fontSize: 26 }}>{t('وخبرتي في الـ IT؟')}</b><div style={{ fontWeight: 700 }}>{t('ERPNext، دعم فني، وبناء أنظمة داخلية للشركات. اضغط لترى تذاكر الدعم بشكل مرح.')}</div></div>
        <L className="btn yellow" to="/it"><Icon n="arrow" s={18} />{t('شاهد خبرتي')}</L></section>
      <section id="quote" className="sec grid" style={{ gridTemplateColumns: 'minmax(0,1fr)', gap: 18 }}>
        <QuoteForm type="tech" flag="acceptingDesign" title={t('اطلب عرض سعر لموقع أو تطبيق')} typeLabel={t('ماذا تحتاج؟')} options={['موقع تعريفي', 'موقع عرض منتجات', 'موقع يستقبل طلبات', 'تطبيق موبايل', 'لا أعرف بعد']} descPlaceholder={t('ما نشاطك؟ ماذا تريد أن يفعل الموقع؟')} />
        <div className="note"><h3 style={{ fontSize: 22 }}>{t('كيف نتفق على السعر؟')}</h3><div style={{ fontWeight: 700, marginTop: 6 }}>{t('أقرأ طلبك، ثم أرد عليك بما يلزم وبسعر واضح قبل أن نبدأ. لا التزام قبل أن نتفق.')}</div></div>
      </section>
    </main>
  );
}
