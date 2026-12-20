import ICONS from '../icons.json';
import { useLang } from '../i18n.jsx';
export default function Icon({ n, s = 22, sw = 2, c = 'currentColor', flip = true, style }) {
  const { lang } = useLang();
  // the arrow icon points left (RTL "forward"); mirror it in English
  const mirror = flip && n === 'arrow' && lang === 'en';
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ flex: 'none', transform: mirror ? 'scaleX(-1)' : undefined, ...style }}><path d={ICONS[n]} /></svg>
  );
}
export function Squiggle({ w = 190, color = '#F4A3B5' }) {
  const d = 'M2 8 q6 -9 12 0' + ' t12 0'.repeat(Math.floor((w - 14) / 12));
  return (
    <svg className="squig" width={w} height="14" viewBox={`0 0 ${w} 14`} aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
