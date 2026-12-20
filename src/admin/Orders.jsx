import { useState } from 'react';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { img } from '../data/cloudinary.js';
import { PageHead, StatusPill, StatusSelect, fmtDate, STATUS } from './adminui.jsx';

export const waLink = (n, text) => { const d = String(n || '').replace(/\D/g, ''); if (!d) return ''; const intl = d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '972' + d.slice(1) : d; return `https://wa.me/${intl}?text=${encodeURIComponent(text || '')}`; };

export default function Orders() {
  const { T, tx, lang } = useLang(); const { data } = useData((st) => st.orders.list(), []); const [f, setF] = useState('all'); const [open, setOpen] = useState(null); const [q, setQ] = useState('');
  const list = (data || []).filter((o) => (f === 'all' || o.status === f) && (!q.trim() || (o.code + ' ' + (o.customer?.name || '')).toLowerCase().includes(q.trim().toLowerCase())));
  const upd = async (o, patch) => { const st = await getStore(); await st.orders.update(o.id, patch); };
  const wa = (o) => waLink(o.customer?.whatsapp, T(`مرحبًا ${o.customer?.name || ''}، بخصوص طلبك ${o.code}.`, `Hello ${o.customer?.name || ''}, about your order ${o.code}.`));
  return (
    <div>
      <PageHead title={T('الطلبات', 'Orders')} />
      <div className="row" style={{ marginBottom: 14 }}>
        {[['all', 'الكل', 'All'], ...STATUS.map(([k, a, e]) => [k, a, e])].map(([k, ar, en]) => <button key={k} type="button" className={'chip' + (f === k ? ' on' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{T(ar, en)}{k !== 'all' && ` (${(data || []).filter((o) => o.status === k).length})`}</button>)}
        <input className="in" style={{ maxWidth: 220, minHeight: 40 }} placeholder={T('ابحثي بالاسم أو الرمز', 'Search name or code')} aria-label={T('بحث', 'Search')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="stack">
        {list.map((o) => (
          <div key={o.id} className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div><b dir="ltr">{o.code}</b> · {o.customer?.name} <span className="muted small">· {fmtDate(o.createdAt, lang)}</span></div>
              <div className="row"><b>{money(o.total || 0)}</b><StatusPill s={o.status} /><StatusSelect value={o.status} onChange={(v) => upd(o, { status: v })} />
                <button type="button" className="btn sm" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? T('إخفاء', 'Hide') : T('التفاصيل', 'Details')}</button></div>
            </div>
            {open === o.id && (
              <div className="stack" style={{ marginTop: 12, gap: 10 }}>
                <div className="tbl-wrap"><table className="tbl"><thead><tr><th>{T('الرسمة', 'Drawing')}</th><th>{T('المقاس', 'Size')}</th><th>{T('الكمية', 'Qty')}</th><th>{T('السعر', 'Price')}</th></tr></thead>
                  <tbody>{(o.items || []).map((it, i) => <tr key={i}><td>{tx(it.title)}{it.note && <div style={{ fontWeight: 800 }}>{T('النص على الرسمة', 'Text on the print')}: “{it.note}”</div>}</td><td>{tx(it.size)} {tx(it.dims)}{it.custom && <div className="small" style={{ fontWeight: 800 }}>{T('مقاس خاص: السعر تقريبي، أكّديه مع الزبونة', 'Custom size: estimated price, confirm it with the customer')}</div>}</td><td>{it.qty}</td><td>{money((it.price || 0) * (it.qty || 1))}</td></tr>)}</tbody></table></div>
                <div className="grid g2" style={{ fontWeight: 600 }}>
                  <div>{T('رقم واتساب', 'WhatsApp')}: <span dir="ltr">{o.customer?.whatsapp}</span><br />{T('المدينة', 'City')}: {o.customer?.city || '—'}<br />{T('الاستلام', 'Delivery')}: {o.customer?.delivery === 'address' ? `${T('توصيل', 'Delivery')}: ${o.customer?.address}` : T('استلام من عندي', 'Pickup')}</div>
                  <div>{T('ملاحظات', 'Notes')}: {o.customer?.notes || '—'}<br />{T('الدفع', 'Payment')}: <b>{o.paymentStatus === 'paid' ? T('مدفوع', 'Paid') : T('غير مدفوع', 'Unpaid')}</b></div>
                </div>
                <div className="row">
                  {wa(o) && <a className="btn sm green" href={wa(o)} target="_blank" rel="noreferrer"><Icon n="chat" s={14} flip={false} />{T('واتساب', 'WhatsApp')}</a>}
                  <button type="button" className="btn sm" onClick={() => upd(o, { paymentStatus: o.paymentStatus === 'paid' ? 'unpaid' : 'paid' })}>{o.paymentStatus === 'paid' ? T('تحديد كغير مدفوع', 'Mark unpaid') : T('تحديد كمدفوع', 'Mark paid')}</button>
                </div>
              </div>)}
          </div>))}
        {!list.length && <div className="muted">{T('لا طلبات.', 'No orders.')}</div>}
      </div>
    </div>
  );
}
