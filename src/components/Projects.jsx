import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../i18n.jsx';
import Icon from './Icon.jsx';
import { img } from '../data/cloudinary.js';
import { picturesOf, webLink } from '../data/projects.js';

export const tagsOf = (w) => String(w.tags || '').split(/[,،]/).map((x) => x.trim()).filter(Boolean);

// All the pictures and details of one project, over the page
export function ProjectModal({ work, start = 0, onClose }) {
  const { t, tx, lang } = useLang(); const rtl = lang !== 'en';
  const pics = picturesOf(work); const [i, setI] = useState(Math.min(start, Math.max(0, pics.length - 1)));
  const close = useRef(null);
  const step = (d) => setI((x) => (x + d + pics.length) % pics.length);
  useEffect(() => {
    const before = document.activeElement; const scroll = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; close.current?.focus();
    return () => { document.body.style.overflow = scroll; before?.focus?.(); };
  }, []);
  useEffect(() => {
    const f = (e) => {
      if (e.key === 'Escape') onClose();
      if (pics.length > 1 && e.key === 'ArrowLeft') step(rtl ? 1 : -1);
      if (pics.length > 1 && e.key === 'ArrowRight') step(rtl ? -1 : 1);
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });
  const url = webLink(work.url);
  return createPortal(
    <div className="pm-back" onClick={onClose}>
      <div className="paper pm-box" role="dialog" aria-modal="true" aria-label={tx(work.title)} onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <h2 className="h2" style={{ fontSize: 30, margin: 0 }}>{tx(work.title)}</h2>
          <button ref={close} type="button" className="btn sm" onClick={onClose}><Icon n="x" s={16} />{t('إغلاق')}</button>
        </div>
        {pics.length > 0 && <img className="pm-img" src={img(pics[i], 1200)} alt={`${tx(work.title)} ${i + 1}`} />}
        {pics.length > 1 && (
          <>
            <div className="row" style={{ justifyContent: 'center', gap: 14 }}>
              <button type="button" className="btn icon yellow" aria-label={t('السابق')} onClick={() => step(-1)}><Icon n="arrow" s={20} flip={false} style={{ transform: rtl ? 'scaleX(-1)' : 'none' }} /></button>
              <b dir="ltr">{i + 1} / {pics.length}</b>
              <button type="button" className="btn icon yellow" aria-label={t('التالي')} onClick={() => step(1)}><Icon n="arrow" s={20} flip={false} style={{ transform: rtl ? 'none' : 'scaleX(-1)' }} /></button>
            </div>
            <div className="pm-thumbs">{pics.map((p, k) => <button key={k} type="button" aria-label={`${k + 1}`} aria-current={k === i} onClick={() => setI(k)}><img src={img(p, 100)} alt="" /></button>)}</div>
          </>
        )}
        {tx(work.desc) && <p style={{ fontWeight: 600, margin: 0, whiteSpace: 'pre-line' }}>{tx(work.desc)}</p>}
        {tagsOf(work).length > 0 && <div className="row" style={{ gap: 6 }}>{tagsOf(work).map((x) => <span key={x} className="pill yellow">{t(x)}</span>)}</div>}
        {url && <a className="btn pink" style={{ alignSelf: 'flex-start' }} href={url} target="_blank" rel="noreferrer"><Icon n="eye" s={18} />{t('زيارة الرابط')}</a>}
      </div>
    </div>, document.body);
}

// A picture that opens the project when pressed
export function Thumb({ work, onOpen, ratio = '4/3', emptyText }) {
  const { t, tx } = useLang(); const pics = picturesOf(work);
  return (
    <button type="button" className="pm-thumb" onClick={onOpen} aria-label={`${t('عرض التفاصيل')}: ${tx(work.title)}`} style={{ aspectRatio: ratio }}>
      {pics[0] ? <img src={img(pics[0], 700)} alt="" loading="lazy" /> : <span className="ph">{emptyText}</span>}
      {pics.length > 1 && <span className="pill pm-count"><Icon n="image" s={14} />{pics.length}</span>}
    </button>
  );
}
