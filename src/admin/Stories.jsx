import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { uploadImage, img } from '../data/cloudinary.js';
import { PageHead, Bi, Toggle, ImageField, Confirm, Lbl, useSave } from './adminui.jsx';
import { STYLES } from '../pages/Stories.jsx';
import { useShape } from '../components/Viewers.jsx';
import { PAPERS } from '../data/cats.js';

const STYLE_LIST = [['coverflow', 'مروحة ثلاثية الأبعاد', '3D fan'], ['flipbook', 'كتاب يتقلّب', 'Flip book'], ['strip', 'شريط طولي', 'Vertical strip'], ['film', 'شاشة سينما', 'Cinema screen'], ['grid', 'لوحة المشاهد', 'Scene board']];
const SHOTS = [['', '—', '—'], ['wide', 'لقطة واسعة', 'Wide'], ['medium', 'لقطة متوسطة', 'Medium'], ['close', 'لقطة قريبة', 'Close-up']];
const emptyPage = () => ({ image: '', text: { ar: '', en: '' }, shot: '', sec: 3 });

export function Stories() {
  const { T, tx, lang } = useLang(); const nav = useNavigate(); const { data } = useData((st) => st.stories.list(), []);
  const flip = async (s, patch) => { const st = await getStore(); await st.stories.save({ ...s, ...patch }); };
  return (
    <div>
      <PageHead title={T('القصص والستوريبورد', 'Stories and storyboards')}><button type="button" className="btn pink" onClick={() => nav('/admin/stories/new')}><Icon n="plus" s={18} flip={false} />{T('قصة جديدة', 'New story')}</button></PageHead>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,260px),1fr))', gap: 14 }}>
        {(data || []).map((s) => (
          <div key={s.id} className="card stack" style={{ padding: 10, gap: 8 }}>
            <img src={img(s.cover, 400)} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'contain', borderRadius: 10, background: '#eee' }} />
            <b>{tx(s.title) || '—'}</b>
            <div className="row" style={{ gap: 4 }}><span className={'pill ' + (s.visible === false ? '' : 'green')}>{s.visible === false ? T('مسودة', 'Draft') : T('منشورة', 'Published')}</span><span className="pill sky">{(STYLE_LIST.find((x) => x[0] === s.display) || STYLE_LIST[0])[lang === 'en' ? 2 : 1]}</span><span className="pill">{s.pages?.length || 0} {T('صفحة', 'pages')}</span></div>
            <div className="row" style={{ gap: 6 }}>
              <Link to={`/admin/stories/${s.id}`} className="btn sm"><Icon n="edit" s={14} flip={false} />{T('تعديل', 'Edit')}</Link>
              <button type="button" className="btn sm" onClick={() => flip(s, { visible: s.visible === false })}>{s.visible === false ? T('نشر', 'Publish') : T('إخفاء', 'Hide')}</button>
              <Confirm onYes={async () => { const st = await getStore(); await st.stories.remove(s.id); }} label={T('حذف', 'Delete')}><Icon n="trash" s={14} flip={false} /></Confirm>
            </div>
          </div>))}
      </div>
    </div>
  );
}

export function StoryEdit() {
  const { id } = useParams(); const nav = useNavigate(); const { T, lang } = useLang(); const [msg, run] = useSave();
  const [s, setS] = useState(null); const [n, setN] = useState(0); const [bulk, setBulk] = useState('');
  const auto = useShape(s && { pages: s.pages });
  useEffect(() => { (async () => {
    if (id === 'new') { const x = { title: { ar: '', en: '' }, blurb: { ar: '', en: '' }, kind: 'story', display: 'coverflow', dir: 'rtl', cover: '', visible: false, pages: [emptyPage(), emptyPage(), emptyPage()] }; setS(x); setN(3); return; }
    const st = await getStore(); const x = await st.stories.get(id); setS(x); setN(x?.pages?.length || 0);
  })(); }, [id]);
  if (!s) return <div aria-busy="true" />;
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const setPage = (i, patch) => setS((x) => ({ ...x, pages: x.pages.map((p, j) => (j === i ? { ...p, ...patch } : p)) }));
  const resize = (count) => { const c = Math.max(1, Math.min(60, Number(count) || 1)); setN(c); setS((x) => ({ ...x, pages: Array.from({ length: c }, (_, i) => x.pages[i] || emptyPage()) })); };
  const move = (i, d) => setS((x) => { const p = [...x.pages]; const j = i + d; if (j < 0 || j >= p.length) return x; [p[i], p[j]] = [p[j], p[i]]; return { ...x, pages: p }; });
  const del = (i) => { setS((x) => ({ ...x, pages: x.pages.filter((_, j) => j !== i) })); setN((c) => Math.max(0, c - 1)); };
  const bulkFill = async (files) => {
    let k = 0; const list = [...files];
    for (const f of list) { setBulk(T(`جارٍ الرفع ${++k} / ${list.length}`, `Uploading ${k} / ${list.length}`)); try { const url = await uploadImage(f, 'admin', { max: 1400, budget: 90000 }); setS((x) => { const pages = [...x.pages]; const at = pages.findIndex((p) => !p.image); if (at >= 0) pages[at] = { ...pages[at], image: url }; else pages.push({ ...emptyPage(), image: url }); setN(pages.length); return { ...x, pages }; }); } catch (e) { console.error(e); } }
    setBulk(''); 
  };
  const save = (publish) => run(async () => {
    if (!s.title.ar && !s.title.en) throw new Error('title');
    const st = await getStore(); const item = { ...s, cover: s.cover || s.pages.find((p) => p.image)?.image || '', visible: publish ?? s.visible, pages: s.pages.map((p) => ({ ...p, sec: Number(p.sec) || 0 })) };
    const newId = await st.stories.save(id === 'new' ? { ...item, id: undefined } : item);
    if (id === 'new') nav(`/admin/stories/${newId}`, { replace: true }); else setS(item);
  });
  const timed = s.display === 'film' || s.kind === 'storyboard';
  return (
    <div className="stack" style={{ gap: 16 }}>
      <PageHead title={id === 'new' ? T('قصة جديدة', 'New story') : T('تعديل القصة', 'Edit story')}>
        <Link to="/admin/stories" className="btn sm">{T('رجوع', 'Back')}</Link>
        <button type="button" className="btn sm" onClick={() => save(false)}>{T('حفظ كمسودة', 'Save as draft')}</button>
        <button type="button" className="btn pink" onClick={() => save(true)}><Icon n="check" s={18} flip={false} />{T('حفظ ونشر', 'Save and publish')}</button>
      </PageHead>
      <div role="status" style={{ fontWeight: 800, minHeight: 22 }}>{msg}</div>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('المعلومات', 'Details')}</h2>
        <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
          <ImageField value={s.cover} onChange={(v) => set('cover', v)} label={T('الغلاف', 'Cover')} w={150} h={190} fit="contain" />
          <div className="stack" style={{ flex: 1, minWidth: 260 }}>
            <Bi label={T('العنوان', 'Title')} value={s.title} onChange={(v) => set('title', v)} />
            <Bi label={T('وصف قصير', 'Short description')} value={s.blurb} onChange={(v) => set('blurb', v)} area />
          </div>
        </div>
        <div className="grid g3">
          <Lbl label={T('النوع', 'Type')}><select className="in" value={s.kind} onChange={(e) => set('kind', e.target.value)}><option value="story">{T('قصة', 'Story')}</option><option value="storyboard">{T('ستوريبورد', 'Storyboard')}</option></select></Lbl>
          <Lbl label={T('اتجاه القراءة', 'Reading direction')}><select className="in" value={s.dir} onChange={(e) => set('dir', e.target.value)}><option value="rtl">{T('من اليمين إلى اليسار', 'Right to left')}</option><option value="ltr">{T('من اليسار إلى اليمين', 'Left to right')}</option></select></Lbl>
          <Lbl label={T('عدد الصفحات / المشاهد', 'Number of pages / scenes')}><input className="in" type="number" min="1" max="60" dir="ltr" value={n} onChange={(e) => setN(e.target.value)} onBlur={(e) => resize(e.target.value)} /></Lbl>
        </div>
        <div className="grid g3" style={{ alignItems: 'end' }}>
          <Lbl label={T('مقاس الصفحات', 'Page size')} hint={T('تظهر الصفحات كاملة. لا يُقص منها شيء.', 'Pages are shown whole. Nothing gets cut.')}>
            <select className="in" value={s.paper || ''} onChange={(e) => setS((x) => ({ ...x, paper: e.target.value, orient: x.orient || (auto > 1 ? 'landscape' : 'portrait') }))}><option value="">{T('تلقائي (حسب الصور)', 'Automatic (from the pictures)')}</option>{PAPERS.map(([k, ar, en]) => <option key={k} value={k}>{T(ar, en)}</option>)}<option value="custom">{T('مقاس آخر', 'Other size')}</option></select></Lbl>
          {s.paper && s.paper !== 'square' && s.paper !== 'custom' && <div className="row" role="group" aria-label={T('الاتجاه', 'Orientation')}>{[['portrait', 'طولي', 'Portrait'], ['landscape', 'عرضي', 'Landscape']].map(([k, ar, en]) => <button key={k} type="button" className={'chip' + ((s.orient || 'portrait') === k ? ' on' : '')} aria-pressed={(s.orient || 'portrait') === k} onClick={() => set('orient', k)}>{T(ar, en)}</button>)}</div>}
          {s.paper === 'custom' && [['paperW', 'العرض (سم)', 'Width (cm)'], ['paperH', 'الارتفاع (سم)', 'Height (cm)']].map(([k, ar, en]) => <Lbl key={k} label={T(ar, en)}><input className="in" type="number" min="1" inputMode="decimal" dir="ltr" value={s[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></Lbl>)}
        </div>
      </section>
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('طريقة العرض في الموقع', 'How it is shown on the site')}</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,170px),1fr))', gap: 10 }}>
          {STYLE_LIST.map(([k, ar, en]) => <button key={k} type="button" aria-pressed={s.display === k} onClick={() => set('display', k)} className="card stack" style={{ cursor: 'pointer', textAlign: 'start', gap: 4, borderColor: s.display === k ? '#26324F' : undefined, background: s.display === k ? '#FFF2C4' : '#fff', borderWidth: s.display === k ? 3 : 2 }}>
            <b>{T(ar, en)}</b><span className="small muted" style={{ fontWeight: 600 }}>{T(STYLES[k][1], '')}</span></button>)}
        </div></section>
      <section className="card stack"><div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0, fontSize: 22 }}>{T('الصفحات والمشاهد', 'Pages and scenes')} ({s.pages.length})</h2>
        <label className="btn sm" style={{ cursor: 'pointer' }}><Icon n="upload" s={16} flip={false} />{T('رفع عدة رسومات دفعة واحدة', 'Upload many at once')}<input type="file" accept="image/*" multiple hidden onChange={(e) => { bulkFill(e.target.files); e.target.value = ''; }} /></label></div>
        {bulk && <div className="note" role="status">{bulk}</div>}
        {s.pages.map((p, i) => (
          <div key={i} className="card" style={{ background: '#FFFDF6', padding: 12 }}>
            <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
              <div className="stack" style={{ alignItems: 'center', gap: 4 }}><b>{i + 1}</b><ImageField value={p.image} onChange={(v) => setPage(i, { image: v })} w={130} h={100} fit="contain" /></div>
              <div className="stack" style={{ flex: 1, minWidth: 240 }}>
                <Bi label={timed ? T('نص المشهد', 'Scene text') : T('نص الصفحة (اختياري)', 'Page text (optional)')} value={p.text} onChange={(v) => setPage(i, { text: v })} />
                {timed && <div className="grid g2"><Lbl label={T('نوع اللقطة', 'Shot type')}><select className="in" value={p.shot || ''} onChange={(e) => setPage(i, { shot: e.target.value })}>{SHOTS.map(([k, ar, en]) => <option key={k} value={k}>{T(ar, en)}</option>)}</select></Lbl>
                  <Lbl label={T('المدة بالثواني', 'Length in seconds')}><input className="in" type="number" min="0" max="120" dir="ltr" value={p.sec ?? ''} onChange={(e) => setPage(i, { sec: e.target.value })} /></Lbl></div>}
              </div>
              <div className="stack" style={{ gap: 6 }}>
                <button type="button" className="btn sm icon" aria-label={T('أعلى', 'Move earlier')} onClick={() => move(i, -1)} disabled={i === 0}><Icon n="arrow" s={14} flip={false} style={{ transform: 'rotate(90deg)' }} /></button>
                <button type="button" className="btn sm icon" aria-label={T('أسفل', 'Move later')} onClick={() => move(i, 1)} disabled={i === s.pages.length - 1}><Icon n="arrow" s={14} flip={false} style={{ transform: 'rotate(-90deg)' }} /></button>
                <Confirm onYes={() => del(i)} label={T('حذف', 'Delete')}><Icon n="trash" s={14} flip={false} /></Confirm>
              </div>
            </div>
          </div>))}
        <button type="button" className="btn" onClick={() => { setS((x) => ({ ...x, pages: [...x.pages, emptyPage()] })); setN((c) => c + 1); }}><Icon n="plus" s={18} flip={false} />{T('صفحة أخرى', 'Add a page')}</button>
      </section>
    </div>
  );
}
