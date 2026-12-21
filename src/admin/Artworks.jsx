import { useState, useEffect } from 'react';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData, useConfig } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { uploadImage, img } from '../data/cloudinary.js';
import { CATS, catOf, catAr, catEn, isExample, PAPERS } from '../data/cats.js';
import { Art } from '../components/ui.jsx';
import { PageHead, Bi, Toggle, ImageField, Confirm, Lbl, useSave } from './adminui.jsx';

const blank = () => ({ title: { ar: '', en: '' }, category: 'drawing', image: '', visible: true, sellAsPrint: true, prices: {} });

function Editor({ item, onClose }) {
  const { T } = useLang(); const { prices } = useConfig(); const [a, setA] = useState({ ...item, category: catOf(item), example: isExample(item) }); const [msg, run] = useSave();
  const set = (k, v) => setA((x) => ({ ...x, [k]: v }));
  // portrait or landscape starts from the picture itself; it can be changed below
  useEffect(() => {
    if (!a.image) return;
    const im = new Image();
    im.onload = () => setA((x) => (x.orient ? x : { ...x, orient: im.naturalWidth > im.naturalHeight ? 'landscape' : 'portrait' }));
    im.src = img(a.image, 300);
  }, [a.image]);
  const save = () => run(async () => {
    if (!a.image) throw new Error('image'); if (!a.title.ar && !a.title.en) throw new Error('title');
    const st = await getStore(); const clean = { ...a, prices: Object.fromEntries(Object.entries(a.prices || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, Number(v)])) };
    await st.artworks.save(clean); onClose();
  });
  return (
    <div className="card stack" role="dialog" aria-label={T('رسمة', 'Drawing')} style={{ gap: 14 }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
        <ImageField value={a.image} onChange={(v) => setA((x) => ({ ...x, image: v, orient: '' }))} label={T('الصورة', 'Image')} w={170} h={210} fit="contain" />
        <div className="stack" style={{ flex: 1, minWidth: 260 }}>
          <Bi label={T('العنوان', 'Title')} value={a.title} onChange={(v) => set('title', v)} />
          <Lbl label={T('النوع', 'Category')}><select className="in" value={catOf(a)} onChange={(e) => set('category', e.target.value)}>{CATS.map(([k, ar, en]) => <option key={k} value={k}>{T(ar, en)}</option>)}</select></Lbl>
          <Lbl label={T('مقاس الورقة', 'Paper size')} hint={T('اختاري المقاس حتى تظهر الرسمة بشكلها الحقيقي. لا يُقص منها شيء.', 'The site shows the drawing in this shape. Nothing gets cut.')}>
            <select className="in" value={a.paper || ''} onChange={(e) => set('paper', e.target.value)}><option value="">{T('تلقائي (حسب الصورة)', 'Automatic (from the picture)')}</option>{PAPERS.map(([k, ar, en]) => <option key={k} value={k}>{T(ar, en)}</option>)}<option value="custom">{T('مقاس آخر', 'Other size')}</option></select></Lbl>
          {a.paper && a.paper !== 'square' && a.paper !== 'custom' && <div className="row" role="group" aria-label={T('الاتجاه', 'Orientation')}>{[['portrait', 'طولي', 'Portrait'], ['landscape', 'عرضي', 'Landscape']].map(([k, ar, en]) => <button key={k} type="button" className={'chip' + ((a.orient || 'portrait') === k ? ' on' : '')} aria-pressed={(a.orient || 'portrait') === k} onClick={() => set('orient', k)}>{T(ar, en)}</button>)}</div>}
          {a.paper === 'custom' && <div className="grid g2" style={{ gap: 10 }}>{[['paperW', 'العرض (سم)', 'Width (cm)'], ['paperH', 'الارتفاع (سم)', 'Height (cm)']].map(([k, ar, en]) => <Lbl key={k} label={T(ar, en)}><input className="in" type="number" min="1" inputMode="decimal" dir="ltr" value={a[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></Lbl>)}</div>}
          {a.paper && a.image && <div style={{ maxWidth: 220 }}><Art art={a} src={img(a.image, 300)} alt={T('معاينة', 'Preview')} style={{ border: 'var(--line)', borderRadius: 8 }} /></div>}
          <Toggle label={T('مثال في صفحة البورتريه', 'Example on the portrait page')} checked={!!a.example} onChange={(v) => set('example', v)} />
          <Toggle label={T('تظهر في الموقع', 'Show on the site')} checked={a.visible !== false} onChange={(v) => set('visible', v)} />
          <Toggle label={T('تُباع كمطبوعة', 'Sell as a print')} checked={a.sellAsPrint !== false} onChange={(v) => set('sellAsPrint', v)} />
        </div>
      </div>
      {a.sellAsPrint !== false && <div><b>{T('أسعار هذه الرسمة (اتركي الخانة فارغة لاستخدام السعر العام)', 'Prices for this drawing (leave empty to use the default price)')}</b>
        <div className="grid g4 keep2" style={{ marginTop: 8 }}>{prices.printSizes.map((s) => <label key={s.id} className="field"><span>{s.label.en} · {T('الافتراضي', 'default')} {money(s.price)}</span>
          <input className="in" type="number" min="0" inputMode="numeric" dir="ltr" value={a.prices?.[s.id] ?? ''} placeholder={String(s.price)} onChange={(e) => set('prices', { ...a.prices, [s.id]: e.target.value })} /></label>)}</div></div>}
      <div className="row"><button type="button" className="btn pink" onClick={save}><Icon n="check" s={18} flip={false} />{T('حفظ', 'Save')}</button><button type="button" className="btn" onClick={onClose}>{T('إلغاء', 'Cancel')}</button><span role="status" className="err" style={{ fontWeight: 700 }}>{msg.startsWith('تعذ') || msg.startsWith('Could') ? T('تأكدي من الصورة والعنوان.', 'Check the image and the title.') : msg}</span></div>
    </div>
  );
}

export default function Artworks() {
  const { T, tx, lang } = useLang(); const { data } = useData((st) => st.artworks.list(), []); const [ed, setEd] = useState(null); const [f, setF] = useState('all'); const [bulk, setBulk] = useState('');
  const list = (data || []).filter((a) => f === 'all' || catOf(a) === f);
  const quick = async (a, patch) => { const st = await getStore(); await st.artworks.save({ ...a, ...patch }); };
  const bulkAdd = async (files) => {
    const st = await getStore(); let n = 0;
    for (const file of [...files]) { setBulk(T(`جارٍ الرفع ${++n} / ${files.length}`, `Uploading ${n} / ${files.length}`)); try { const url = await uploadImage(file, 'admin'); const name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '); await st.artworks.save({ ...blank(), image: url, title: { ar: name, en: name } }); } catch (e) { console.error(e); } }
    setBulk(T('تمت الإضافة. عدّلي العناوين والأسعار.', 'Added. Now edit the titles and prices.')); setTimeout(() => setBulk(''), 4000);
  };
  if (ed) return <><PageHead title={T(ed.id ? 'تعديل رسمة' : 'رسمة جديدة', ed.id ? 'Edit drawing' : 'New drawing')} /><Editor item={ed} onClose={() => setEd(null)} /></>;
  return (
    <div>
      <PageHead title={T('الرسومات', 'Drawings')}>
        <label className="btn sm" style={{ cursor: 'pointer' }}><Icon n="upload" s={16} flip={false} />{T('رفع عدة صور', 'Upload many')}<input type="file" accept="image/*" multiple hidden onChange={(e) => { bulkAdd(e.target.files); e.target.value = ''; }} /></label>
        <button type="button" className="btn pink" onClick={() => setEd(blank())}><Icon n="plus" s={18} flip={false} />{T('رسمة جديدة', 'New drawing')}</button>
      </PageHead>
      {bulk && <div className="note" role="status" style={{ marginBottom: 12 }}>{bulk}</div>}
      <div className="row" style={{ marginBottom: 14 }}>{[['all', 'الكل', 'All'], ...CATS].map(([k, ar, en]) => <button key={k} type="button" className={'chip' + (f === k ? ' on' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{T(ar, en)}</button>)}</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,200px),1fr))', gap: 14 }}>
        {list.map((a) => (
          <div key={a.id} className="card stack" style={{ padding: 10, gap: 8, opacity: a.visible === false ? .55 : 1 }}>
            <Art art={a} box={4 / 5} src={img(a.image, 400)} alt={tx(a.title)} style={{ borderRadius: 10 }} />
            <b style={{ fontSize: 15 }}>{tx(a.title) || '—'}</b>
            <div className="row" style={{ gap: 4 }}><span className="pill">{T(catAr(a), catEn(a))}</span>{a.sellAsPrint === false && <span className="pill">{T('غير معروضة للبيع', 'Not for sale')}</span>}{a.visible === false && <span className="pill">{T('مخفية', 'Hidden')}</span>}</div>
            <div className="row" style={{ gap: 6 }}>
              <button type="button" className="btn sm" onClick={() => setEd(a)}><Icon n="edit" s={14} flip={false} />{T('تعديل', 'Edit')}</button>
              <button type="button" className="btn sm icon" aria-label={a.visible === false ? T('إظهار', 'Show') : T('إخفاء', 'Hide')} onClick={() => quick(a, { visible: a.visible === false })}><Icon n="eye" s={14} flip={false} /></button>
              <Confirm onYes={async () => { const st = await getStore(); await st.artworks.remove(a.id); }} label={T('حذف', 'Delete')}><Icon n="trash" s={14} flip={false} /></Confirm>
            </div>
          </div>))}
        {!list.length && <div className="muted">{T('لا رسومات هنا.', 'No drawings here.')}</div>}
      </div>
    </div>
  );
}
