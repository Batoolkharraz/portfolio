import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero, Heading } from '../components/ui.jsx';
import { useConfig } from '../hooks.jsx';

const WHAT = [['brush', 'بورتريه', 'أرسم صورتك أو صورة من تحبين بأسلوبي.', '/portraits'], ['frame', 'مطبوعات', 'رسوماتي بمقاسات من فوتوكارد إلى بوستر كبير.', '/shop'],
  ['layers', 'تصميم جرافيك', 'دعوات وبوسترات وهويات، وفيها رسوماتي.', '/graphic-design'], ['code', 'مواقع وتطبيقات', 'مواقع صغيرة ومتوسطة وتطبيقات Flutter.', '/tech'],
  ['game', 'ألعاب', 'ألعاب صنعتها وروابط لعبها.', '/games']];
const TL = [['نوفمبر 2024 – الآن', 'مطوّرة Full Stack · MaxFlow', 'تطبيقات Flutter، تطبيق مخزون ومتجر إلكتروني، تكامل Google Wallet، وقيادة فريق ERP صغير.'],
  ['أغسطس – نوفمبر 2024', 'متدرّبة · MaxFlow', 'وحدة الخدمة والإصلاح في ERPNext.'], ['أبريل 2022 – أبريل 2024', 'مساعدة مدرّب · zaina course', ''],
  ['2019 – 2024', 'بكالوريوس هندسة حاسوب · جامعة النجاح', ''], ['2022 – 2023', 'دورة Full Stack · Knowledge Academy', '']];
const SKILLS = [['لغات', ['Python', 'JavaScript', 'Dart', 'SQL', 'HTML / CSS'], 'pink'], ['أطر وأدوات بناء', ['Flutter', 'Node.js / Express', 'React', 'Vue.js', 'ERPNext / Frappe'], 'yellow'],
  ['قواعد بيانات وسحابة', ['Firebase', 'MongoDB', 'MariaDB / MySQL', 'ObjectBox', 'Cloudinary'], 'green'], ['أدوات', ['Git / GitHub', 'Postman', 'VS Code', 'Linux'], 'sky']];

export default function About() {
  const { t, tx } = useLang(); const { settings } = useConfig();
  return (
    <main className="wrap">
      <Hero title={t('أهلًا، أنا [اسمك]').replace('[اسمك]', tx(settings.displayName))}
        text={t('مهندسة حاسوب من نابلس. في النهار أبني تطبيقات ومواقع، وفي الليل أرسم بورتريه وقصصًا وأصمّم. هذا الموقع يجمع كل ما أعمله في مكان واحد.')}
        actions={<>
          {settings.cvUrl ? <a className="btn yellow" href={settings.cvUrl} download><Icon n="download" s={18} />{t('حمّلي سيرتي الذاتية')}</a>
            : <span className="btn yellow" aria-disabled="true" style={{ opacity: .6 }}><Icon n="download" s={18} />{t('حمّلي سيرتي الذاتية')}</span>}
          <L className="btn pink" to="/portraits"><Icon n="brush" s={18} />{t('اطلبي بورتريه')}</L>
          <a className="btn" href="#contact"><Icon n="chat" s={18} />{t('تواصلي معي')}</a></>}
        art={<div style={{ width: 260 }} className="paper"><div className="ph" style={{ margin: 14, minHeight: 230 }}>{settings.photo ? <img src={settings.photo} alt="" style={{ width: '100%', borderRadius: 12 }} /> : t('صورتك هنا')}</div>
          <div style={{ padding: '0 16px 14px' }}><div style={{ fontFamily: 'var(--display)', fontSize: 28 }}>{tx(settings.displayName)}</div>
            <div className="row" style={{ gap: 6 }}><span className="pill pink">{t('مطوّرة Full Stack')}</span><span className="pill yellow">{t('رسّامة بورتريه')}</span></div></div></div>} />
      <div className="row" style={{ gap: 8, marginTop: 14 }}>{['مطوّرة Full Stack', 'رسّامة بورتريه', 'مصمّمة جرافيك', 'ألعاب'].map((x, i) => <span key={x} className={'pill ' + ['pink', 'yellow', 'green', 'sky'][i]}>{t(x)}</span>)}</div>

      <section className="sec"><h2 className="h2">{t('ماذا أفعل')}</h2>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {WHAT.map(([ic, a, b, to]) => (
            <L key={to} to={to} className="paper card lift2" style={{ textDecoration: 'none' }}><span className="icobox"><Icon n={ic} /></span><h3 style={{ marginTop: 10 }}>{t(a)}</h3><div className="muted" style={{ fontWeight: 600 }}>{t(b)}</div></L>
          ))}
        </div></section>

      <section className="sec"><h2 className="h2">{t('الخبرة والدراسة')}</h2>
        <ol className="stack" style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>
          {TL.map(([d, h, p]) => (
            <li key={h} className="paper card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <span className="pill yellow" style={{ alignSelf: 'flex-start' }}>{t(d)}</span>
              <div style={{ flex: 1, minWidth: 220 }}><b style={{ fontSize: 18 }}>{t(h)}</b>{p && <div className="muted" style={{ fontWeight: 600 }}>{t(p)}</div>}</div>
            </li>
          ))}
        </ol></section>

      <section className="sec"><h2 className="h2">{t('المهارات')}</h2>
        <div className="grid g2" style={{ marginTop: 16 }}>
          {SKILLS.map(([h, items, c]) => (
            <div key={h} className="paper card"><h3>{t(h)}</h3><div className="row" style={{ gap: 8, marginTop: 8 }}>{items.map((x) => <span key={x} className={'pill ' + c}>{x}</span>)}</div></div>
          ))}
          <div className="paper card"><h3>{t('اللغات')}</h3><div className="row" style={{ gap: 8, marginTop: 8 }}><span className="pill">{t('العربية: الأم')}</span><span className="pill">{t('الإنجليزية: متقدّم')}</span></div></div>
        </div></section>

      <section id="contact" className="sec paper card" style={{ background: 'linear-gradient(#FFE9A8,#FFD76A)', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 240 }}><h2 className="h2">{t('تحبين نعمل شيئًا معًا؟')}</h2><div style={{ fontWeight: 700 }}>{t('اختاري ما يناسبك: اطلبي من الموقع مباشرة، أو راسليني.')}</div></div>
        <div className="row"><L className="btn pink" to="/portraits">{t('اطلبي بورتريه')}</L><L className="btn" to="/graphic-design">{t('اطلبي تصميمًا')}</L><L className="btn" to="/tech">{t('اطلبي موقعًا')}</L></div>
      </section>
    </main>
  );
}
