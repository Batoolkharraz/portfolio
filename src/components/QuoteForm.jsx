import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import Icon from './Icon.jsx';
import { Field, ImageDrop, useSubmitRequest, NoOrders, PhoneField } from './ui.jsx';
import { normalizePhone, DEFAULT_CC } from '../data/countries.js';

// Shared quote form for graphic design and websites/apps
export default function QuoteForm({ type, title, typeLabel, options, descPlaceholder, files, filesHint, filesLabel, flag }) {
  const { t } = useLang();
  const [f, setF] = useState({ name: '', cc: DEFAULT_CC, contact: '', kind: options[0], deadline: '', desc: '' });
  const [imgs, setImgs] = useState([]); const [err, setErr] = useState({});
  const [st, submit] = useSubmitRequest(type);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = t('اكتبي اسمك');
    const mail = f.contact.includes('@'); const contact = mail ? f.contact.trim() : normalizePhone(f.cc, f.contact);
    if (!contact || (mail && !/^\S+@\S+\.\S+$/.test(contact))) er.contact = t('اكتبي رقم الواتساب أو البريد');
    setErr(er); if (Object.keys(er).length) return;
    submit({ customer: { name: f.name.trim(), contact }, data: { kind: f.kind, deadline: f.deadline, description: f.desc }, images: imgs });
  };
  return (
    <form className="paper card" onSubmit={go} noValidate style={{ padding: 22 }}>
      <h2 className="h2" style={{ marginBottom: 14 }}>{title}</h2>
      <NoOrders flag={flag} />
      <div className="form">
        <Field label={t('الاسم')} error={err.name}><input className="in" value={f.name} onChange={set('name')} placeholder={t('اسمك')} autoComplete="name" /></Field>
        <PhoneField allowEmail label={t('واتساب أو بريد')} cc={f.cc} onCc={(v) => setF({ ...f, cc: v })} value={f.contact} onChange={(v) => setF({ ...f, contact: v })} error={err.contact} placeholder={t('59 123 4567 أو البريد')} />
        <Field label={typeLabel}><select className="in" value={f.kind} onChange={set('kind')}>{options.map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></Field>
        <Field label={t('الموعد المطلوب')}><input className="in" type="date" value={f.deadline} onChange={set('deadline')} /></Field>
        <Field label={files ? t('وصف الفكرة') : t('وصف المشروع')} full><textarea className="in" value={f.desc} onChange={set('desc')} placeholder={descPlaceholder} /></Field>
        {files && <ImageDrop label={filesLabel} hint={filesHint} value={imgs} onChange={setImgs} max={5} />}
        <div className="full row">
          <button className="btn pink" type="submit" disabled={st.busy}><Icon n="check" s={18} />{t('أرسلي الطلب')}</button>
          {st.error && <span className="err" role="alert">{t('حدث خطأ. جرّبي مرة أخرى.')}</span>}
        </div>
      </div>
    </form>
  );
}
