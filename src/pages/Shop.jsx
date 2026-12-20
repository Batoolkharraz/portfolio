import { useState, useMemo } from 'react';
import { useLang, L } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';
import { useData, useConfig, fromPrice } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';
import { money } from '../i18n.jsx';
import { catOf, usedCats } from '../data/cats.js';

export default function Shop() {
  const { t, tx } = useLang(); const { prices } = useConfig();
  const [cat, setCat] = useState('all'); const [q, setQ] = useState('');
  const { data } = useData((st) => st.artworks.list(), []);
  const list = useMemo(() => (data || []).filter((a) => a.visible !== false && a.sellAsPrint !== false && (cat === 'all' || catOf(a) === cat) && (!q.trim() || tx(a.title).toLowerCase().includes(q.trim().toLowerCase()) || (a.title.ar || '').includes(q.trim()) || (a.title.en || '').toLowerCase().includes(q.trim().toLowerCase()))), [data, cat, q, tx]);
  const sizes = prices.printSizes;
  const chips = usedCats((data || []).filter((a) => a.visible !== false && a.sellAsPrint !== false));
  return (
    <main className="wrap">
      <Hero title={t('المطبوعات')} text={t('رسوماتي مطبوعة بمقاسات تناسب البيت والمكتب والهدايا: من بطاقة صغيرة إلى بوستر كبير.')}
        actions={<a className="btn yellow" href="#sizes"><Icon n="tag" s={18} />{t('كيف أطلب؟')}</a>} />
      <section id="sizes" className="sec paper card"><div className="row" style={{ justifyContent: 'space-between' }}><h2 className="h2" style={{ fontSize: 28 }}>{t('المقاسات')}</h2><span className="muted small" style={{ fontWeight: 700 }}>{t('أسعار افتراضية، تتغير من لوحة التحكم')}</span></div>
        <div className="sizes" style={{ marginTop: 12 }}>{sizes.map((s) => <div key={s.id} className="size" style={{ cursor: 'default' }}><span>{tx(s.label)}</span><small>{tx(s.dims)}</small><b>{money(s.price)}</b></div>)}</div></section>
      <section className="sec"><div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="h2">{t('اختاري رسمة')}</h2>
        <div className="row">{[['all', 'الكل'], ...chips.map((c) => [c[0], c[1]])].map(([k, l]) => <button key={k} type="button" className={'chip' + (cat === k ? ' on' : '')} aria-pressed={cat === k} onClick={() => setCat(k)}>{t(l)}</button>)}
          <label className="row" style={{ gap: 6 }}><span className="sr">{t('ابحثي عن رسمة')}</span><input className="in" style={{ width: 200 }} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ابحثي عن رسمة')} /></label></div></div>
        <div className="grid g4" style={{ marginTop: 18 }}>
          {list.map((a) => (
            <L key={a.id} to={`/shop/${a.id}`} className="paper lift2" style={{ textDecoration: 'none', overflow: 'hidden', display: 'block' }}>
              <img src={img(a.image, 600)} alt={tx(a.title)} loading="lazy" style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', display: 'block', borderBottom: 'var(--line)' }} />
              <div style={{ padding: 14 }}><b style={{ display: 'block', fontSize: 17 }}>{tx(a.title)}</b>
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}><span className="muted" style={{ fontWeight: 700 }}>{t('من')} <b style={{ color: 'var(--navy)' }}>{money(fromPrice(a, sizes))}</b></span><span className="pill yellow">{t('اختاري المقاس')}</span></div></div>
            </L>
          ))}
        </div>
        {!list.length && <div className="muted center" style={{ padding: 40, fontWeight: 800 }}>—</div>}
      </section>
    </main>
  );
}
