// Websites and apps live in the same collection as the design projects, marked kind: 'tech' (no new database rules needed).
// The apps below are built in. Saving one from the dashboard stores a copy with the same id, which replaces it.
const b = (ar, en) => ({ ar, en });
const A = (id, title, desc, tags, color) => ({ id, kind: 'tech', builtin: true, title: b(title, title), desc, tags, color, url: '', image: '', images: [], visible: true });

export const MAIN_APP = A('tech-tashtosh', 'Furniture Tashtosh', b('تطبيق متجر أثاث وإدارة طلبات يعمل على أكثر من منصة. لكل مستخدم دوره: مدير، مورّد، فنّي، زبون. وكل دور يرى ما يخصّه فقط.', 'A furniture shop and order management app that runs on more than one platform. Each user has a role: manager, supplier, technician, customer. And each role sees only what concerns them.'), '', 'yellow');
export const APPS = [
  A('tech-marham', 'Marham', b('مشروع التخرج.', 'Graduation project.'), 'Flutter, Node.js, MongoDB, PayPal', 'pink'),
  A('tech-communicrafty', 'CommuniCrafty', b('الخادم لمنصة تجمع الحرفيين والفنانين.', 'The backend of a platform that brings craftspeople and artists together.'), 'Node.js, الخادم', 'green'),
  A('tech-vetrina', 'Vetrina', b('متجر إلكتروني (عمل في MaxFlow).', 'An online shop (work at MaxFlow).'), 'Flutter, تجارة إلكترونية', 'yellow'),
  A('tech-mrtacos', 'MrTacos · Aladiyat', b('تطبيق مطعم وتطبيق سوبرماركت.', 'A restaurant app and a supermarket app.'), 'Flutter, الطلبات', 'sky'),
];
export const BUILTIN_APPS = [MAIN_APP, ...APPS];

export const isTech = (w) => w.kind === 'tech';
// saved entries, with the built-in apps filled in: newest of her own first, then the built-in ones
export function techList(works) {
  const saved = (works || []).filter(isTech);
  const own = saved.filter((w) => !BUILTIN_APPS.some((x) => x.id === w.id)).reverse();
  return [...own, ...BUILTIN_APPS.map((x) => ({ ...x, ...saved.find((w) => w.id === x.id), builtin: true }))];
}
export const picturesOf = (w) => [w.image, ...(w.images || [])].filter(Boolean);
// only web links; "example.com" gets https:// added
export const webLink = (url) => {
  const u = String(url || '').trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return /^[a-z][a-z0-9+.-]*:/i.test(u) ? '' : 'https://' + u;
};
