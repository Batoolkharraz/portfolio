import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';
import { useData } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';

export const STYLES = { coverflow: ['مروحة ثلاثية الأبعاد', 'قصص قصيرة بصفحات عريضة'], flipbook: ['كتاب يتقلّب', 'قصص مصوّرة بصفحات طولية'], strip: ['شريط طولي', 'قصص طويلة، والأنسب للموبايل'], film: ['شاشة سينما', 'ستوريبورد بلقطات متتابعة'], grid: ['لوحة المشاهد', 'ستوريبورد: نظرة شاملة'] };
export const pagesLabel = (lang, n) => (lang === 'en' ? `${n} page${n === 1 ? '' : 's'}` : `${n} صفحة`);

export default function Stories() {
  const { t, tx, lang } = useLang();
  const { data } = useData((st) => st.stories.list(), []);
  const list = (data || []).filter((s) => s.visible !== false);
  return (
    <main className="wrap">
      <Hero title={t('القصص والستوريبورد')} text={t('كل قصة لها طريقتها: مروحة، كتاب يتقلّب، شريط طويل، شاشة سينما أو لوحة مشاهد. اختر واحدة وافتحها.')}
        actions={<><L className="btn pink" to="/stories/choco"><Icon n="book" s={18} />{t('ابدأ من الشوكولاتة العجيبة')}</L><L className="btn" to="/drawings"><Icon n="image" s={18} />{t('معرض الرسومات')}</L></>} />
      <div className="grid g3 sec" style={{ marginTop: 24 }}>
        {list.map((s) => (
          <L key={s.id} to={`/stories/${s.id}`} className="paper stack lift2" style={{ overflow: 'hidden', gap: 0, textDecoration: 'none' }}>
            <div style={{ position: 'relative' }}><img src={img(s.cover, 700)} alt={tx(s.title)} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'contain', background: '#F1E6D6', display: 'block', borderBottom: 'var(--line)' }} />
              <span className="pill pink" style={{ position: 'absolute', top: 10, insetInlineStart: 10 }}>{s.kind === 'storyboard' ? t('ستوريبورد') : t('قصة')}</span>
              {s.example && <span className="pill" style={{ position: 'absolute', top: 10, insetInlineEnd: 10 }}>{t('مثال على الأسلوب')}</span>}</div>
            <div style={{ padding: 16, flex: 1 }} className="stack"><h2 className="h2" style={{ fontSize: 28 }}>{tx(s.title)}</h2><div className="muted" style={{ fontWeight: 600 }}>{tx(s.blurb)}</div>
              <div className="row" style={{ gap: 8 }}><span className="pill sky">{t(STYLES[s.display]?.[0] || 'مروحة ثلاثية الأبعاد')}</span><span className="pill">{pagesLabel(lang, s.pages.length)}</span></div>
              <span className="btn pink" style={{ marginTop: 'auto' }}><Icon n="book" s={18} />{t('افتحها')}</span></div>
          </L>))}
        <aside className="note stack" style={{ borderRadius: 20 }}><h2 className="h2" style={{ fontSize: 26 }}>{t('خمس طرق للعرض')}</h2><div style={{ fontWeight: 700 }}>{t('في لوحة التحكم تختار لكل قصة الطريقة التي تُعرض بها. الموقع يتغيّر تلقائيًا.')}</div>
          {Object.values(STYLES).map(([a, b]) => <div key={a}><b>{t(a)}</b><div className="small" style={{ fontWeight: 600 }}>{t(b)}</div></div>)}</aside>
      </div>
    </main>
  );
}
