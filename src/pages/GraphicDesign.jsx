import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { Hero, Heading } from '../components/ui.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import { useData } from '../hooks.jsx';
import { img } from '../data/cloudinary.js';

const SERVICES = [['mail', 'دعوات وبطاقات', 'زفاف، مواليد، مناسبات، مع رسم خاص بكِ.', 'pink'], ['image', 'بوسترات وبانرات', 'إعلانات ولافتات وصور للسوشال.', 'yellow'],
  ['star', 'شعارات وهوية', 'شعار وألوان وخطوط لمشروعك.', 'green'], ['layers', 'تصاميم للملابس', 'هودي وتيشيرت وطباعة.', 'sky'],
  ['brush', 'رسم مخصص داخل التصميم', 'شخصيات وإطارات مرسومة باليد.', 'pink'], ['globe', 'واجهات مواقع', 'تصميم شاشة لموقع أو تطبيق.', 'yellow']];
const BG = { pink: '#FAB6C6', yellow: '#FFE189', green: '#BFE8B8', sky: '#A9C4F0' };

export default function GraphicDesign() {
  const { t, tx } = useLang();
  const works = useData((st) => st.works.list(), []);
  const list = (works.data || []).filter((w) => w.visible !== false);
  return (
    <main className="wrap">
      <Hero title={t('تصميم جرافيك')} text={t('دعوات وبوسترات وهويات وتصاميم للملابس، وفيها رسوماتي الخاصة. أخبريني بفكرتك، وأعطيكِ عرض سعر.')}
        actions={<><a className="btn pink" href="#quote"><Icon n="layers" s={18} />{t('اطلبي عرض سعر')}</a><a className="btn" href="#work"><Icon n="eye" s={18} />{t('شاهدي أعمالي')}</a></>}
        art={<svg width="190" height="150" viewBox="0 0 190 150"><rect x="40" y="26" width="100" height="108" rx="10" fill="#F4A3B5" stroke="#26324F" strokeWidth="3" transform="rotate(-6 90 80)" /><rect x="56" y="46" width="68" height="52" rx="6" fill="#FFF7E6" stroke="#26324F" strokeWidth="2.5" transform="rotate(-6 90 80)" /><circle cx="86" cy="64" r="10" fill="#FFD76A" stroke="#26324F" strokeWidth="2" transform="rotate(-6 90 80)" /><path d="M150 14l24 12-8 18-24-12z" fill="#FFD76A" stroke="#26324F" strokeWidth="3" /></svg>} />
      <section className="sec"><h2 className="h2">{t('ماذا أصمّم')}</h2><div className="muted" style={{ fontWeight: 700 }}>{t('السعر حسب المشروع. أخبريني بالتفاصيل وأرد بعرض واضح.')}</div>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {SERVICES.map(([ic, a, b, c]) => <div key={a} className="paper card"><span className="icobox" style={{ background: BG[c] }}><Icon n={ic} /></span><h3 style={{ marginTop: 10 }}>{t(a)}</h3><div className="muted" style={{ fontWeight: 600 }}>{t(b)}</div></div>)}
        </div></section>
      <section id="work" className="sec"><h2 className="h2">{t('من أعمالي')}</h2>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {list.map((w) => (
            <figure key={w.id} style={{ margin: 0 }}>
              {w.image ? <img className="art-img" src={img(w.image, 700)} alt={tx(w.title)} loading="lazy" style={{ aspectRatio: '4/3' }} /> : <div className="ph" style={{ aspectRatio: '4/3' }} aria-hidden="true" />}
              <figcaption style={{ fontWeight: 800, marginTop: 6 }}>{tx(w.title)}</figcaption>
            </figure>
          ))}
        </div></section>
      <section id="quote" className="sec">
        <QuoteForm type="design" flag="acceptingDesign" title={t('اطلبي عرض سعر')} typeLabel={t('نوع المشروع')}
          options={['دعوة أو بطاقة', 'بوستر أو بانر', 'شعار وهوية', 'تصميم للملابس', 'شيء آخر']} descPlaceholder={t('اكتبي ما تريدين، والألوان والمقاسات إن عرفتِ')}
          files filesLabel={t('ملفات أو أمثلة تعجبك')} filesHint={t('صور أو شعار قديم أو أي مرجع')} />
      </section>
    </main>
  );
}
