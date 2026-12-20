import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero } from '../components/ui.jsx';
import { useData } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';

function Cover({ g }) {
  if (g.cover) return <img src={img(g.cover, 800)} alt="" style={{ width: '100%', height: 190, objectFit: 'cover' }} />;
  const night = g.theme === 'night';
  return (
    <svg viewBox="0 0 400 190" width="100%" height="190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="190" fill={night ? '#3A3D7C' : '#A9D8F5'} />
      {night ? <><circle cx="70" cy="50" r="22" fill="#FFF0C0" /><circle cx="82" cy="46" r="18" fill="#3A3D7C" opacity=".55" />{[[150, 30], [210, 60], [300, 24], [340, 80], [260, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#fff" />)}</>
        : <><circle cx="330" cy="44" r="26" fill="#FFE189" /><ellipse cx="90" cy="48" rx="46" ry="14" fill="#fff" opacity=".85" /><ellipse cx="130" cy="40" rx="30" ry="12" fill="#fff" opacity=".85" /></>}
      <path d="M0 140 Q90 90 200 130 T400 120 V190 H0z" fill={night ? '#4B3F8F' : '#7CC58A'} />
      <path d="M0 160 Q120 120 240 156 T400 150 V190 H0z" fill={night ? '#2B2760' : '#5FAE69'} />
      {night ? <rect x="236" y="62" width="40" height="72" rx="20" fill="#FFE189" stroke="#fff" strokeWidth="5" /> : <path d="M120 150 V100 M120 100 q-26 -8 -34 -30 q26 4 34 30 M120 100 q26 -8 34 -30 q-26 4 -34 30" stroke="#26324F" strokeWidth="3" fill="#FFD76A" />}
    </svg>
  );
}

export default function Games() {
  const { t, tx } = useLang();
  const { data } = useData((st) => st.games.list(), []);
  const list = (data || []).filter((g) => g.visible !== false);
  return (
    <main className="wrap">
      <Hero title={t('ألعابي')} text={t('ألعاب صنعتُها بنفسي. اضغطي على أي لعبة لتلعبيها.')} color="#FFD76A"
        art={<svg width="200" height="130" viewBox="0 0 200 130"><path d="M40 40 Q100 10 160 40 Q190 60 176 100 Q168 118 150 100 L136 84 H64 L50 100 Q32 118 24 100 Q10 60 40 40z" fill="#3A4570" stroke="#1F2842" strokeWidth="4" /><circle cx="140" cy="54" r="8" fill="#F4A3B5" /><circle cx="158" cy="66" r="8" fill="#FFD76A" /><circle cx="122" cy="66" r="8" fill="#A9C4F0" /><circle cx="140" cy="78" r="8" fill="#BFE8B8" /><path d="M56 54h22M67 43v22" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg>} />
      <div className="grid g2 sec" style={{ marginTop: 24 }}>
        {list.map((g) => (
          <article key={g.id} className="paper" style={{ overflow: 'hidden' }}>
            <Cover g={g} />
            <div style={{ padding: 18 }} className="stack">
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}><h2 className="h2" style={{ fontSize: 30 }}>{tx(g.title)}</h2><span className="pill pink">{t('لعبة')}</span></div>
              <div style={{ fontWeight: 700 }}>{tx(g.desc)}</div>
              <div className="row" style={{ gap: 8 }}>{g.genre && <span className="pill yellow">{g.genre}</span>}{g.platform && <span className="pill sky">{g.platform}</span>}{g.engine && <span className="pill green">{g.engine}</span>}</div>
              <div className="row">
                {g.url ? <a className="btn pink" href={g.url} target="_blank" rel="noreferrer"><Icon n="game" s={18} />{t('العبي الآن')}</a> : <span className="btn pink" aria-disabled="true" style={{ opacity: .6 }}><Icon n="game" s={18} />{t('العبي الآن')}</span>}
                {g.shots && <a className="btn" href={g.shots} target="_blank" rel="noreferrer"><Icon n="image" s={18} />{t('لقطات من اللعبة')}</a>}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="paper card sec" style={{ borderStyle: 'dashed', display: 'flex', gap: 14, alignItems: 'center' }}>
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="6" fill="#FFD76A" stroke="#26324F" strokeWidth="2" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="18" cy="7" rx="4.5" ry="6" fill="#F4A3B5" stroke="#26324F" strokeWidth="2" transform={`rotate(${a} 18 18)`} />)}</svg>
        <div><b style={{ fontFamily: 'var(--display)', fontSize: 24 }}>{t('لعبة جديدة قريبًا')}</b><div style={{ fontWeight: 700 }}>{t('كلما أنهيت لعبة جديدة، أضيفها من لوحة التحكم وتظهر هنا.')}</div></div>
      </div>
    </main>
  );
}
