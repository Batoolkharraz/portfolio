import { useParams } from 'react-router-dom';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData } from '../hooks.jsx';
import { VIEWERS } from '../components/Viewers.jsx';
import { STYLES, pagesLabel } from './Stories.jsx';

export default function StoryView() {
  const { id } = useParams(); const { t, tx, lang } = useLang();
  const { data: s, loading } = useData((st) => st.stories.get(id), [id]);
  if (loading) return <div className="wrap page" aria-busy="true" />;
  if (!s) return <main className="wrap page"><h1 className="h1">404</h1><L className="btn" to="/stories">{t('القصص')}</L></main>;
  const V = VIEWERS[s.display] || VIEWERS.coverflow; const title = tx(s.title);
  const share = () => { const u = location.href; if (navigator.share) navigator.share({ title, url: u }).catch(() => {}); else navigator.clipboard?.writeText(u); };
  return (
    <main className="wrap page">
      <L to="/stories" className="row small" style={{ fontWeight: 800, textDecoration: 'none', gap: 6 }}><Icon n="arrow" s={16} style={{ transform: lang === 'en' ? 'none' : 'scaleX(-1)' }} flip={false} />{t('كل القصص')}</L>
      <div className="hero" style={{ marginTop: 6, marginBottom: 20 }}>
        <div className="txt"><h1 className="h1" style={{ fontSize: 'clamp(34px,5vw,56px)' }}>{title}</h1>
          <div className="row" style={{ marginTop: 8 }}><span className="pill yellow">{s.kind === 'storyboard' ? t('ستوريبورد') : t('قصة')}</span><span className="pill">{pagesLabel(lang, s.pages.length)}</span><span className="pill sky">{t(STYLES[s.display]?.[0] || 'مروحة ثلاثية الأبعاد')}</span></div>
          <p style={{ fontWeight: 700, margin: '10px 0 0' }}>{tx(s.blurb)}</p></div>
        <div className="row"><L className="btn pink" to="/shop"><Icon n="frame" s={18} />{t('اطلبي رسمة منها')}</L><button type="button" className="btn" onClick={share}><Icon n="link" s={18} />{t('مشاركة')}</button></div>
      </div>
      <V story={s} alt={title} />
    </main>
  );
}
