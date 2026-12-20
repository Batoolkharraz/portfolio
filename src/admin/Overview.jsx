import { Link } from 'react-router-dom';
import { useLang, money } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { useData, useConfig } from '../hooks.jsx';
import { getStore } from '../data/index.js';
import { StatusPill, PageHead, Toggle, fmtDate, useSave } from './adminui.jsx';

export default function Overview() {
  const { T, lang } = useLang(); const { settings } = useConfig(); const [msg, run] = useSave();
  const o = useData((st) => st.orders.list(), []); const r = useData((st) => st.requests.list(), []);
  const a = useData((st) => st.artworks.list(), []); const s = useData((st) => st.stories.list(), []);
  const orders = o.data || [], reqs = r.data || [];
  const week = Date.now() - 7 * 864e5; const wk = orders.filter((x) => x.createdAt >= week);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
  const per = days.map((d) => orders.filter((x) => x.createdAt >= d.getTime() && x.createdAt < d.getTime() + 864e5).length); const mx = Math.max(1, ...per);
  const newO = orders.filter((x) => x.status === 'new').length, newR = reqs.filter((x) => x.status === 'new').length;
  const toggle = (k, v) => run(async () => { const st = await getStore(); await st.saveConfig({ settings: { ...settings, [k]: v } }); });
  const K = ({ ic, n, h, bg, to }) => <Link to={to} className="kpi" style={{ background: bg, textDecoration: 'none', color: 'inherit' }}><Icon n={ic} s={30} flip={false} /><div><b>{n}</b><div style={{ fontWeight: 700 }}>{h}</div></div></Link>;
  const day = (d) => d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'short' });
  return (
    <div className="stack" style={{ gap: 18 }}>
      <PageHead title={T('نظرة عامة', 'Overview')}><span role="status" className="muted" style={{ fontWeight: 700 }}>{msg}</span></PageHead>
      <div className="grid g4 keep2">
        <K ic="cart" n={newO} h={T('طلبات جديدة', 'New orders')} bg="#FFE9EE" to="/admin/orders" />
        <K ic="inbox" n={newR} h={T('رسائل جديدة', 'New messages')} bg="#FFF2C4" to="/admin/requests" />
        <K ic="image" n={(a.data || []).length} h={T('رسومات', 'Drawings')} bg="#DDE8FF" to="/admin/artworks" />
        <K ic="book" n={(s.data || []).length} h={T('قصص', 'Stories')} bg="#DFF3E3" to="/admin/stories" />
      </div>
      <div className="grid g2">
        <section className="card" aria-labelledby="wk"><h2 id="wk" style={{ fontSize: 22, margin: '0 0 12px' }}>{T('طلبات هذا الأسبوع', 'Orders this week')}: {wk.length}</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 130 }} role="img" aria-label={per.join(', ')}>
            {per.map((n, i) => <div key={i} style={{ flex: 1, textAlign: 'center', fontWeight: 800, fontSize: 13 }}><div style={{ height: 8 + (n / mx) * 90, background: n ? '#F4A3B5' : '#E4E7F0', border: '2px solid rgba(38,50,79,.6)', borderRadius: 8 }} />{n}<div className="muted" style={{ fontSize: 11 }}>{day(days[i])}</div></div>)}
          </div></section>
        <section className="card" aria-labelledby="st"><h2 id="st" style={{ fontSize: 22, margin: '0 0 12px' }}>{T('حالة الموقع', 'Site status')}</h2>
          <div className="stack" style={{ gap: 12 }}>
            <Toggle label={T('استقبال طلبات المطبوعات', 'Accepting print orders')} checked={settings.acceptingOrders !== false} onChange={(v) => toggle('acceptingOrders', v)} />
            <Toggle label={T('استقبال طلبات البورتريه', 'Accepting portrait orders')} checked={settings.acceptingPortraits !== false} onChange={(v) => toggle('acceptingPortraits', v)} />
            <Toggle label={T('استقبال مشاريع التصميم', 'Accepting design projects')} checked={settings.acceptingDesign !== false} onChange={(v) => toggle('acceptingDesign', v)} />
          </div></section>
      </div>
      <section className="card" aria-labelledby="lt"><div className="row" style={{ justifyContent: 'space-between' }}><h2 id="lt" style={{ fontSize: 22, margin: 0 }}>{T('آخر الطلبات', 'Latest orders')}</h2><Link className="btn sm" to="/admin/orders">{T('كل الطلبات', 'All orders')}</Link></div>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>{T('الرمز', 'Code')}</th><th>{T('الاسم', 'Name')}</th><th>{T('المجموع', 'Total')}</th><th>{T('الحالة', 'Status')}</th><th>{T('التاريخ', 'Date')}</th></tr></thead>
          <tbody>{orders.slice(0, 5).map((x) => <tr key={x.id}><td dir="ltr"><b>{x.code}</b></td><td>{x.customer?.name}</td><td>{money(x.total || 0)}</td><td><StatusPill s={x.status} /></td><td>{fmtDate(x.createdAt, lang)}</td></tr>)}
            {!orders.length && <tr><td colSpan="5" className="muted">{T('لا طلبات بعد.', 'No orders yet.')}</td></tr>}</tbody></table></div></section>
      <div className="row"><Link className="btn pink" to="/admin/artworks"><Icon n="plus" s={18} flip={false} />{T('أضيفي رسمة', 'Add a drawing')}</Link><Link className="btn yellow" to="/admin/stories"><Icon n="plus" s={18} flip={false} />{T('أضيفي قصة', 'Add a story')}</Link></div>
    </div>
  );
}
