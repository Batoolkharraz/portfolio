import { waDigits } from '../data/countries.js';
import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { L, useLang, useOtherLangPath, withLang } from '../i18n.jsx';
import Icon from './Icon.jsx';
import { useCart, useConfig, isDemo } from '../hooks.jsx';

const NAV = [['الرئيسية', '/', 'home'], ['من أنا', '/about', 'user'], ['بورتريه', '/portraits', 'brush'], ['المطبوعات', '/shop', 'frame'],
  ['تصميم', '/graphic-design', 'layers'], ['برمجة', '/tech', 'code'], ['ألعاب', '/games', 'game'], ['القصص', '/stories', 'book']];

function Item({ to, icon, children, onClick, end }) {
  const { lang } = useLang();
  return (
    <NavLink to={withLang(lang, to)} end={end} onClick={onClick} className={({ isActive }) => (isActive ? 'on' : '')}>
      <Icon n={icon} s={18} />{children}
    </NavLink>
  );
}

export function Header() {
  const { t, tx, lang } = useLang();
  const { settings } = useConfig();
  const cart = useCart();
  const other = useOtherLangPath();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  // the open menu covers the page: Esc closes it, the page behind does not scroll, and widening the window closes it
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    const wide = () => { const b = document.querySelector('.menubtn'); if (b && !b.offsetParent) setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', esc); window.addEventListener('resize', wide);
    document.querySelector('.drawer-x')?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); window.removeEventListener('resize', wide); };
  }, [open]);
  return (
    <header className="hdr">
      <div className="hdr-in paper">
        <nav className="nav" aria-label={t('القائمة الرئيسية')}>
          {NAV.map(([ar, to, ic]) => <Item key={to} to={to} icon={ic} end={to === '/'}>{t(ar)}</Item>)}
        </nav>
        <div className="hdr-end">
          <L to="/order" className="cartbtn" aria-label={t('طلبي')}>
            <Icon n="cart" s={20} /><span className="lbl">{t('طلبي')}</span><span className="n">{cart.count}</span>
          </L>
          <Link to={other} className="langbtn" lang={lang === 'en' ? 'ar' : 'en'} aria-label={lang === 'en' ? 'العربية' : 'English'}>{lang === 'en' ? 'عربي' : 'EN'}</Link>
          <button className="menubtn" aria-expanded={open} aria-label={t('القائمة')} onClick={() => setOpen(!open)}><Icon n={open ? 'x' : 'menu'} /></button>
        </div>
      </div>
      {open && <div className="scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
      <nav className={'drawer paper' + (open ? ' open' : '')} aria-label={t('القائمة الرئيسية')} onClick={(e) => e.target.closest('a') && setOpen(false)}>
        <button type="button" className="btn icon drawer-x" aria-label={t('إغلاق')} onClick={() => setOpen(false)}><Icon n="x" /></button>
        {NAV.map(([ar, to, ic]) => <Item key={to} to={to} icon={ic} end={to === '/'}>{t(ar)}</Item>)}
        <Item to="/drawings" icon="image">{t('رسوماتي')}</Item><Item to="/it" icon="list">{t('خبرتي في الـ IT')}</Item>
      </nav>
    </header>
  );
}

export function Footer() {
  const { t, tx } = useLang();
  const { settings: s } = useConfig();
  const wa = waDigits(s.whatsapp) ? `https://wa.me/${waDigits(s.whatsapp)}` : null;
  return (
    <footer className="ftr">
      <div className="ftr-in paper">
        <div className="ttl">{t('تواصل معي')}</div>
        {wa ? <a className="it" href={wa}><Icon n="chat" />{t('واتساب')}</a> : <span className="it"><Icon n="chat" />{t('واتساب [رقمك]')}</span>}
        {s.email ? <a className="it" href={`mailto:${s.email}`}><Icon n="mail" />{s.email}</a> : <span className="it"><Icon n="mail" />[your@email]</span>}
        <a className="it" href={`https://www.instagram.com/${s.instagram || 'batool.kharraz'}/`} target="_blank" rel="noreferrer"><Icon n="link" />@{s.instagram || 'batool.kharraz'}</a>
        <a className="it" href={s.github || 'https://github.com/Batoolkharraz'} target="_blank" rel="noreferrer"><Icon n="code" />GitHub{s.linkedin ? ' · LinkedIn' : ''}</a>
        <div className="cp">© {tx(s.displayName)} · {t('رسم + برمجة')}</div>
      </div>
    </footer>
  );
}

export function DemoBanner() {
  const { lang } = useLang();
  if (!isDemo) return null;
  return <div className="banner" role="note">{lang === 'en' ? 'Demo mode: orders and changes stay in this browser only.' : 'وضع تجريبي: الطلبات والتعديلات تبقى في هذا المتصفح فقط.'}</div>;
}

export default function Layout({ children, footer = true }) {
  return (<><DemoBanner /><Header />{children}{footer && <Footer />}</>);
}
