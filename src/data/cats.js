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
