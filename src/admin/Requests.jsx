import { useState } from 'react';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { img } from '../data/cloudinary.js';
import { PageHead, StatusPill, StatusSelect, fmtDate, STATUS } from './adminui.jsx';
import { waLink } from './Orders.jsx';

const TYPES = { portrait: ['بورتريه', 'Portrait'], design: ['تصميم جرافيك', 'Graphic design'], tech: ['موقع أو تطبيق', 'Website or app'] };
export default function Requests() {
  const { T, lang } = useLang(); const { data } = useData((st) => st.requests.list(), []); const [f, setF] = useState('all'); const [open, setOpen] = useState(null);
  const list = (data || []).filter((o) => f === 'all' || o.status === f);
  const upd = async (o, patch) => { const st = await getStore(); await st.requests.update(o.id, patch); };
  const ty = (o) => T(...(TYPES[o.type] || ['طلب', 'Request']));
  return (
    <div>
      <PageHead title={T('الرسائل والطلبات الخاصة', 'Messages and special requests')} />
      <div className="row" style={{ marginBottom: 14 }}>{[['all', 'الكل', 'All'], ...STATUS].map(([k, ar, en]) => <button key={k} type="button" className={'chip' + (f === k ? ' on' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{T(ar, en)}</button>)}</div>
      <div className="stack">
        {list.map((o) => { const c = o.customer || {}; const contact = c.whatsapp || c.contact; return (
          <div key={o.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div><b dir="ltr">{o.code}</b> · <span className="pill yellow">{ty(o)}</span> {c.name} <span className="muted small">· {fmtDate(o.createdAt, lang)}</span></div>
              <div className="row">{o.estimate ? <b>{T('تقدير', 'Estimate')} {money(o.estimate)}</b> : null}<StatusPill s={o.status} /><StatusSelect value={o.status} onChange={(v) => upd(o, { status: v })} />
                <button type="button" className="btn sm" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? T('إخفاء', 'Hide') : T('التفاصيل', 'Details')}</button></div>
            </div>
            {open === o.id && (
              <div className="stack" style={{ marginTop: 12, gap: 10, fontWeight: 600 }}>
                <div>{T('التواصل', 'Contact')}: <span dir="ltr">{contact || '—'}</span>{c.city ? ` · ${c.city}` : ''}</div>
                {Object.entries(o.data || {}).filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => <div key={k}><span className="muted">{k}</span>: {String(v)}</div>)}
                {!!o.images?.length && <div className="row">{o.images.map((u, i) => <a key={i} href={u} target="_blank" rel="noreferrer"><img src={img(u, 200)} alt={T(`صورة مرجعية ${i + 1}`, `Reference ${i + 1}`)} style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 10, border: '2px solid rgba(38,50,79,.4)' }} /></a>)}</div>}
                {waLink(contact) && /\d{7}/.test(String(contact).replace(/\D/g, '')) && !String(contact).includes('@') && <div><a className="btn sm green" href={waLink(contact, T(`مرحبًا ${c.name || ''}، بخصوص طلبك ${o.code}.`, `Hello ${c.name || ''}, about your request ${o.code}.`))} target="_blank" rel="noreferrer"><Icon n="chat" s={14} flip={false} />{T('واتساب', 'WhatsApp')}</a></div>}
              </div>)}
          </div>); })}
        {!list.length && <div className="muted">{T('لا رسائل.', 'No messages.')}</div>}
      </div>
    </div>
  );
}
