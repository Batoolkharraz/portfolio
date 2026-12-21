// Drawing types. A drawing is a print, a poster or a drawing (general).
export const CATS = [['print', 'مطبوعات', 'Prints'], ['poster', 'بوسترات', 'Posters'], ['drawing', 'رسومات', 'Drawings']];
// Older saved drawings used portrait / story / other. They still work: they are shown under the new types.
const LEGACY = { portrait: 'drawing', story: 'print', other: 'drawing', wool: 'drawing' };
export const catOf = (a) => (CATS.some((c) => c[0] === a?.category) ? a.category : LEGACY[a?.category] || 'drawing');
export const catAr = (a) => CATS.find((c) => c[0] === catOf(a))[1];
export const catEn = (a) => CATS.find((c) => c[0] === catOf(a))[2];
// Drawings shown as examples on the portrait page (older drawings of type "portrait" count too)
export const isExample = (a) => (a?.example != null ? !!a.example : a?.category === 'portrait');
// the types that have at least one drawing in the list
export const usedCats = (list) => CATS.filter((c) => list.some((a) => catOf(a) === c[0]));

// The paper a drawing was made on, so the site shows it in its real shape: [id, Arabic, English, short side cm, long side cm]
export const PAPERS = [['a6', 'A6', 'A6', 10.5, 14.8], ['a5', 'A5', 'A5', 14.8, 21], ['a4', 'A4', 'A4', 21, 29.7], ['a3', 'A3', 'A3', 29.7, 42], ['a2', 'A2', 'A2', 42, 59.4],
  ['photocard', 'فوتوكارد 6×9', 'Photocard 6×9', 6, 9], ['poster', 'بوستر 50×70', 'Poster 50×70', 50, 70], ['square', 'مربع', 'Square', 1, 1]];
// width / height of a drawing, or null when no size was chosen (the picture's own shape is used then)
export const shapeOf = (a) => {
  if (a?.paper === 'custom') { const w = Number(a.paperW); const h = Number(a.paperH); return w > 0 && h > 0 ? w / h : null; }
  const p = PAPERS.find((x) => x[0] === a?.paper);
  if (!p) return null;
  return a.orient === 'landscape' ? p[4] / p[3] : p[3] / p[4];
};
