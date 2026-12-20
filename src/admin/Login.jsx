import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import Icon from '../components/Icon.jsx';
import { isDemo } from '../data/index.js';

export default function Login({ store, lang, setLang }) {
  const { T } = useLang(); const nav = useNavigate();
  const [e, setE] = useState(''); const [p, setP] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = async (ev) => {
    ev.preventDefault(); setErr(''); setBusy(true);
    try { await store.auth.login(e.trim(), p); nav('/admin'); } catch { setErr(T('البريد أو كلمة المرور غير صحيحة.', 'The email or password is not correct.')); setBusy(false); }
  };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative' }}>
      <button type="button" className="langbtn" style={{ position: 'absolute', top: 24, insetInlineStart: 24 }} onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{lang === 'en' ? 'عربي' : 'EN'}</button>
      <form className="paper" onSubmit={go} style={{ width: 'min(100%,420px)', padding: 28 }}>
        <h1 style={{ fontSize: 38 }}>{T('لوحة التحكم', 'Dashboard')}</h1>
        <p style={{ fontWeight: 700, margin: '6px 0 18px' }}>{T('للدخول، استخدمي بريدك وكلمة المرور.', 'Sign in with your email and password.')}</p>
        {isDemo && <div className="note small" style={{ marginBottom: 14 }}>{T('وضع تجريبي: اكتبي أي بريد وأي كلمة مرور.', 'Demo mode: type any email and any password.')}</div>}
        <div className="stack">
          <label className="field"><span>{T('البريد الإلكتروني', 'Email')}</span><input className="in" type="email" dir="ltr" value={e} onChange={(x) => setE(x.target.value)} autoComplete="username" required /></label>
          <label className="field"><span>{T('كلمة المرور', 'Password')}</span><input className="in" type="password" dir="ltr" value={p} onChange={(x) => setP(x.target.value)} autoComplete="current-password" required /></label>
          {err && <div className="err" role="alert">{err}</div>}
          <button className="btn navy" type="submit" disabled={busy}><Icon n="lock" s={18} flip={false} />{T('دخول', 'Sign in')}</button>
        </div>
      </form>
    </div>
  );
}
