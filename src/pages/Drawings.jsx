import { useState } from 'react';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';
import { useData } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';

const CATS = { portrait: 'بورتريه', story: 'من القصص', wool: 'ورش الصوف' };
export default function Drawings() {
  const { t, tx } = useLang(); const [cat, setCat] = useState('all');
  const { data } = useData((st) => st.artworks.list(), []);
  const all = (data || []).filter((a) => a.visible !== false);
  const cats = ['all', 'portrait', 'story', ...(all.some((a) => a.category === 'wool') ? ['wool'] : [])];
  const list = all.filter((a) => cat === 'all' || a.category === cat);
  return (
    <main className="wrap">
      <Hero title={t('رسوماتي')} text={t('بورتريهات، ومشاهد من قصصي. كل رسمة تقدرين تطلبينها مطبوعة بالمقاس الذي تحبينه.')}
        actions={<><L className="btn pink" to="/portraits"><Icon n="brush" s={18} />{t('اطلبي بورتريه')}</L><L className="btn" to="/stories"><Icon n="book" s={18} />{t('القصص')}</L></>} />
      <section className="sec"><div className="row" style={{ justifyContent: 'space-between' }}><h2 className="h2">{t('المعرض')}</h2>
        <div className="row">{cats.map((k) => <button key={k} type="button" className={'chip' + (cat === k ? ' on' : '')} aria-pressed={cat === k} onClick={() => setCat(k)}>{k === 'all' ? t('الكل') : t(CATS[k])}</button>)}</div></div>
        <div style={{ columnGap: 18, columnWidth: 250, marginTop: 18 }}>
          {list.map((a) => (
            <figure key={a.id} className="paper" style={{ margin: '0 0 18px', breakInside: 'avoid', overflow: 'hidden' }}>
              <img src={img(a.image, 600)} alt={tx(a.title)} loading="lazy" style={{ width: '100%', display: 'block', borderBottom: 'var(--line)' }} />
              <figcaption style={{ padding: 12 }}><b style={{ display: 'block' }}>{tx(a.title)}</b>
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}><span className="pill pink">{t(CATS[a.category] || 'بورتريه')}</span>{a.sellAsPrint !== false && <L className="btn sm" to={`/shop/${a.id}`} aria-label={t('اطلبيها مطبوعة')}><Icon n="frame" s={16} />{t('مطبوعة')}</L>}</div></figcaption>
            </figure>))}
        </div></section>
      <section className="sec paper card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', background: 'linear-gradient(#FFD9E2,#FAB6C6)' }}>
        <Icon n="link" s={32} /><div style={{ flex: 1, minWidth: 200 }}><b style={{ fontFamily: 'var(--display)', fontSize: 28 }}>{t('المزيد على إنستغرام')}</b><div dir="ltr" style={{ fontWeight: 700, textAlign: 'start' }}>@batool.kharraz</div></div>
        <a className="btn pink" href="https://www.instagram.com/batool.kharraz/" target="_blank" rel="noreferrer"><Icon n="arrow" s={18} />{t('افتحي الصفحة')}</a></section>
    </main>
  );
}
