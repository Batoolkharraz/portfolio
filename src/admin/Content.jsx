import { useState, useEffect } from 'react';
import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useConfig, useData, isDemo } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { PageHead, Bi, Lbl, Toggle, ImageField, GalleryField, Confirm, useSave } from './adminui.jsx';
import { hasCloud } from '../data/cloudinary.js';
import { isTech, techList } from '../data/projects.js';

const THEMES = [['meadow', 'مرج', 'Meadow'], ['night', 'ليل', 'Night'], ['candy', 'حلوى', 'Candy'], ['sea', 'بحر', 'Sea']];

function Settings() {
  const { T } = useLang(); const { settings } = useConfig(); const [s, setS] = useState(null); const [msg, run] = useSave();
  useEffect(() => { if (!s) setS({ ...settings }); }, [settings]); // eslint-disable-line
  if (!s) return null; const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const tx = (k, label, ph, dir = 'ltr') => <Lbl label={label}><input className="in" dir={dir} value={s[k] || ''} placeholder={ph} onChange={(e) => set(k, e.target.value)} /></Lbl>;
  return (
    <section className="card stack"><div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0, fontSize: 22 }}>{T('معلومات الموقع', 'Site information')}</h2><div className="row"><span role="status" style={{ fontWeight: 800 }}>{msg}</span><button type="button" className="btn pink" onClick={() => run(async () => { const st = await getStore(); await st.saveConfig({ settings: s }); })}><Icon n="check" s={18} flip={false} />{T('حفظ', 'Save')}</button></div></div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
        <ImageField value={s.photo} onChange={(v) => set('photo', v)} label={T('صورتك', 'Your photo')} w={140} h={170} />
        <div className="stack" style={{ flex: 1, minWidth: 260 }}><Bi label={T('الاسم الظاهر', 'Display name')} value={s.displayName} onChange={(v) => set('displayName', v)} /><Bi label={T('جملة قصيرة تحت الاسم', 'Tagline')} value={s.tagline} onChange={(v) => set('tagline', v)} /></div>
      </div>
      <div className="grid g2">
        {tx('whatsapp', T('رقم واتساب (مع رمز الدولة)', 'WhatsApp number (with country code)'), '+970 59 123 4567')}{tx('email', T('البريد الإلكتروني', 'Email'), 'you@example.com')}
        {tx('instagram', 'Instagram', 'batool.kharraz')}{tx('github', 'GitHub', 'username')}{tx('linkedin', 'LinkedIn', 'https://…')}{tx('cvUrl', T('رابط السيرة الذاتية (PDF)', 'CV link (PDF)'), 'https://…')}
      </div>
      <div className="stack"><Toggle label={T('استقبال طلبات المطبوعات', 'Accepting print orders')} checked={s.acceptingOrders !== false} onChange={(v) => set('acceptingOrders', v)} /><Toggle label={T('استقبال طلبات البورتريه', 'Accepting portrait orders')} checked={s.acceptingPortraits !== false} onChange={(v) => set('acceptingPortraits', v)} /><Toggle label={T('استقبال مشاريع التصميم', 'Accepting design projects')} checked={s.acceptingDesign !== false} onChange={(v) => set('acceptingDesign', v)} /></div>
    </section>
  );
}

// A small editor for games, design works, and websites/apps
function ListEditor({ coll, title, fields, blank, addLabel, rows = (d) => d, gallery }) {
  const { T, tx } = useLang(); const { data } = useData((st) => st[coll].list(), []); const [ed, setEd] = useState(null); const [msg, run] = useSave(); const [uploading, setUploading] = useState(false);
  const save = () => run(async () => { const st = await getStore(); const { builtin: _b, ...item } = ed; await st[coll].save(item); setEd(null); });
  const imageKey = coll === 'games' ? 'cover' : 'image';
  // a smaller cover leaves room for the gallery when pictures are kept in the database
  const coverOpts = gallery && !hasCloud ? { max: 1400, budget: 150000 } : undefined;
  return (
    <section className="card stack"><div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0, fontSize: 22 }}>{title}</h2><button type="button" className="btn sm pink" disabled={uploading} onClick={() => setEd(blank())}><Icon n="plus" s={16} flip={false} />{addLabel}</button></div>
      {ed && <div className="card stack" style={{ background: '#FFFDF6' }} role="dialog" aria-label={title}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 16 }}><ImageField opts={coverOpts} value={ed.cover ?? ed.image} onChange={(v) => setEd((x) => x && { ...x, [imageKey]: v })} label={T('الصورة', 'Image')} w={150} h={110} />
          <div className="stack" style={{ flex: 1, minWidth: 240 }}><Bi label={T('الاسم', 'Name')} value={ed.title} onChange={(v) => setEd((x) => x && { ...x, title: v })} />{fields(ed, setEd, T)}
          {gallery && <GalleryField onBusy={setUploading} label={T('صور إضافية (تظهر عند الضغط على المشروع)', 'More pictures (shown when the project is opened)')} value={ed.images} onChange={(f) => setEd((x) => x && { ...x, images: f(x.images) })} />}</div></div>
        <Toggle label={T('تظهر في الموقع', 'Show on the site')} checked={ed.visible !== false} onChange={(v) => setEd((x) => x && { ...x, visible: v })} />
        <div className="row"><button type="button" className="btn pink" disabled={uploading} onClick={save}>{T('حفظ', 'Save')}</button><button type="button" className="btn" disabled={uploading} onClick={() => setEd(null)}>{T('إلغاء', 'Cancel')}</button><span role="status" style={{ fontWeight: 800 }}>{msg}</span></div></div>}
      <div className="stack" style={{ gap: 8 }}>{rows(data || []).map((x) => <div key={x.id} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid rgba(38,50,79,.12)', paddingBottom: 8 }}><span style={{ fontWeight: 700, opacity: x.visible === false ? .5 : 1 }}>{tx(x.title) || '—'}</span>
        <div className="row"><button type="button" className="btn sm" disabled={uploading} onClick={() => setEd(x)}><Icon n="edit" s={14} flip={false} />{T('تعديل', 'Edit')}</button>{!x.builtin && <Confirm onYes={async () => { const st = await getStore(); await st[coll].remove(x.id); }} label={T('حذف', 'Delete')}><Icon n="trash" s={14} flip={false} /></Confirm>}</div></div>)}</div>
    </section>
  );
}

const projectFields = (ed, setEd, T) => <><Bi label={T('التفاصيل', 'Details')} value={ed.desc} onChange={(v) => setEd((x) => x && { ...x, desc: v })} area />
  <Lbl full label={T('الرابط (URL)', 'Link (URL)')}><input className="in" dir="ltr" value={ed.url || ''} placeholder="https://…" onChange={(e) => { const v = e.target.value; setEd((x) => x && { ...x, url: v }); }} /></Lbl></>;

export default function Content() {
  const { T } = useLang(); const [msg, setMsg] = useState('');
  const seed = async () => { setMsg('…'); try { const st = await getStore(); const n = isDemo ? await st.resetDemo() : await st.seedDefaults(); setMsg(isDemo ? T('تمت إعادة الإعدادات الافتراضية.', 'Default content restored.') : T(`تمت إضافة ${n} عنصر ناقص.`, `Added ${n} missing item(s).`)); } catch (e) { console.error(e); setMsg(T('تعذّرت العملية: ', 'That did not work: ') + (e.code || e.message || '')); } };
  return (
    <div className="stack" style={{ gap: 16 }}>
      <PageHead title={T('المحتوى والإعدادات', 'Content and settings')} />
      <Settings />
      <ListEditor coll="games" title={T('ألعابي', 'My games')} addLabel={T('لعبة جديدة', 'New game')} blank={() => ({ title: { ar: '', en: '' }, desc: { ar: '', en: '' }, genre: '', platform: '', engine: '', url: '', cover: '', theme: 'meadow', visible: true })}
        fields={(ed, setEd, T) => <><Bi label={T('وصف قصير', 'Short description')} value={ed.desc} onChange={(v) => setEd((x) => x && { ...x, desc: v })} area />
          <div className="grid g2">{[['genre', T('النوع', 'Genre')], ['platform', T('المنصة', 'Platform')], ['engine', T('المحرّك', 'Engine')], ['url', T('رابط اللعبة', 'Game link')]].map(([k, l]) => <Lbl key={k} label={l}><input className="in" dir="ltr" value={ed[k] || ''} placeholder={k === 'url' ? 'https://…' : ''} onChange={(e) => { const v = e.target.value; setEd((x) => x && { ...x, [k]: v }); }} /></Lbl>)}
            <Lbl label={T('لون البطاقة', 'Card colour')}><select className="in" value={ed.theme || 'meadow'} onChange={(e) => { const v = e.target.value; setEd((x) => x && { ...x, theme: v }); }}>{THEMES.map(([k, a, e]) => <option key={k} value={k}>{T(a, e)}</option>)}</select></Lbl></div></>} />
      <ListEditor coll="works" title={T('مشاريع التصميم', 'Design projects')} addLabel={T('مشروع جديد', 'New project')} blank={() => ({ title: { ar: '', en: '' }, desc: { ar: '', en: '' }, url: '', image: '', images: [], visible: true })} rows={(d) => d.filter((w) => !isTech(w))} gallery fields={projectFields} />
      <ListEditor coll="works" title={T('المواقع والتطبيقات (البرمجة)', 'Websites and apps (code)')} addLabel={T('موقع أو تطبيق جديد', 'New website or app')} blank={() => ({ kind: 'tech', title: { ar: '', en: '' }, desc: { ar: '', en: '' }, url: '', tags: '', image: '', images: [], visible: true })} rows={techList} gallery
        fields={(ed, setEd, T) => <>{projectFields(ed, setEd, T)}<Lbl full label={T('الأدوات (افصلي بينها بفاصلة)', 'Tools (separate with commas)')}><input className="in" dir="ltr" value={ed.tags || ''} placeholder="React, Flutter, Firebase" onChange={(e) => { const v = e.target.value; setEd((x) => x && { ...x, tags: v }); }} /></Lbl></>} />
      <section className="card stack"><h2 style={{ margin: 0, fontSize: 22 }}>{T('المحتوى الافتراضي', 'Default content')}</h2>
        <p className="muted" style={{ margin: 0, fontWeight: 600 }}>{isDemo ? T('يمسح كل تعديلاتك التجريبية في هذا المتصفح ويعيد المحتوى الأصلي.', 'Clears all your demo changes in this browser and brings back the original content.') : T('يضيف الرسومات والقصص والألعاب والأسعار الافتراضية الناقصة فقط، ولا يغيّر أي شيء أضفتِه أو عدّلتِه.', 'Adds only the default drawings, stories, games and prices that are missing. It never changes anything you added or edited.')}</p>
        <div className="row"><Confirm onYes={seed} yes={T('نعم، تأكيد', 'Yes, confirm')} label={isDemo ? T('إعادة ضبط التجربة', 'Reset the demo') : T('تحميل المحتوى الافتراضي', 'Load default content')}>{isDemo ? T('إعادة ضبط التجربة', 'Reset the demo') : T('تحميل المحتوى الافتراضي', 'Load default content')}</Confirm><span role="status" style={{ fontWeight: 800 }}>{msg}</span></div></section>
    </div>
  );
}
