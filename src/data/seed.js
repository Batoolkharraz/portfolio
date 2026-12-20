// Default content for demo mode, and for the one-time seed of a new Firebase project (see README).
const b = (ar, en) => ({ ar, en });
// BASE_URL is '/' on the real site, './' in the preview build
const img = (n) => `${import.meta.env.BASE_URL}img/${n}.jpg`;

export const PRINT_SIZES = [
  { id: 'photocard', label: b('فوتوكارد', 'Photocard'), dims: b('6×9 سم', '6×9 cm'), price: 5 },
  { id: 'a6', label: b('A6', 'A6'), dims: b('10×15 سم', '10×15 cm'), price: 12 },
  { id: 'a5', label: b('A5', 'A5'), dims: b('15×21 سم', '15×21 cm'), price: 25 },
  { id: 'a4', label: b('A4', 'A4'), dims: b('21×30 سم', '21×30 cm'), price: 45 },
  { id: 'a3', label: b('A3', 'A3'), dims: b('30×42 سم', '30×42 cm'), price: 80 },
  { id: 'a2', label: b('A2', 'A2'), dims: b('42×60 سم', '42×60 cm'), price: 130 },
  { id: 'poster', label: b('بوستر', 'Poster'), dims: b('50×70 سم', '50×70 cm'), price: 170 },
];

export const PRICES = {
  printSizes: PRINT_SIZES,
  custom: { perCm2: 0.05, min: 30 }, // custom print size: price per square centimetre, and the lowest price
  portrait: { face: 70, half: 120, full: 170, person: 60, background: 30, rushPct: 25 },
  texts: { tech: b('السعر بالاتفاق', 'By agreement'), design: b('السعر حسب المشروع', 'Depends on the project') },
};

export const SETTINGS = {
  displayName: b('[اسمك]', '[Your name]'),
  acceptingOrders: true, acceptingPortraits: true, acceptingDesign: true,
  whatsapp: '', email: '', instagram: 'batool.kharraz', github: '', linkedin: '',
  tagline: b('IT بالنهار، رسم بالليل', 'IT by day, drawing by night'),
};

const A = (id, ar, en, cat, image, sell = true) => ({ id, title: b(ar, en), category: cat, image, visible: true, sellAsPrint: sell, prices: {}, createdAt: 0 });
const EXAMPLES = ['sway', 'umbrella', 'hijab', 'baby', 'family'];
export const ARTWORKS = [
  A('sway', 'ارقصي معي', 'Sway with me', 'drawing', img('sway')),
  A('umbrella', 'بنت المظلة في البندقية', 'Girl with umbrella', 'drawing', img('umbrella')),
  A('hijab', 'الوشاح البنفسجي', 'The purple scarf', 'drawing', img('hijab')),
  A('baby', 'طفل في الغابة', 'Jungle baby', 'drawing', img('baby')),
  A('family', 'العائلة', 'Family', 'drawing', img('family')),
  A('h_camera', 'من «ما وراء حورية»: الكاميرا', 'From “Beyond Houria”: the camera', 'print', img('h_camera')),
  A('h_winter', 'من «ما وراء حورية»: الشتاء', 'From “Beyond Houria”: winter', 'print', img('h_winter')),
  A('h_running', 'من «ما وراء حورية»: الركض', 'From “Beyond Houria”: running', 'print', img('h_running')),
  A('h_clock', 'من «ما وراء حورية»: الساعة', 'From “Beyond Houria”: the clock', 'print', img('h_clock')),
  A('h_therapy', 'من «ما وراء حورية»: الجلسة', 'From “Beyond Houria”: the sitting', 'print', img('h_therapy')),
  A('h_potions', 'من «ما وراء حورية»: الجرعات', 'From “Beyond Houria”: the potions', 'print', img('h_potions')),
  A('h_desk', 'من «ما وراء حورية»: المكتب', 'From “Beyond Houria”: the office', 'print', img('h_desk')),
  A('choco_cover', 'غلاف «الشوكولاتة العجيبة»', '“The Wonderful Chocolate” cover', 'poster', img('choco_cover')),
].map((a) => (EXAMPLES.includes(a.id) ? { ...a, example: true } : a));

const pages = (n, ...imgs) => Array.from({ length: n }, (_, i) => ({ image: imgs[i] ? img(imgs[i]) : '', text: b('', ''), shot: '', sec: 3 }));
export const STORIES = [
  {
    id: 'choco', title: b('الشوكولاتة العجيبة', 'The Wonderful Chocolate'), kind: 'story', display: 'coverflow', dir: 'rtl',
    blurb: b('قصة أطفال عن مصنع شوكولاتة لا مثيل له.', 'A children’s story about a chocolate factory like no other.'),
    cover: img('choco_cover'), visible: true, order: 1,
    pages: pages(9, 'choco_cover', 'choco_r1', 'choco_l1', 'choco_r2', 'choco_l2', 'choco_r3', 'choco_l3', 'choco_r4', 'choco_l4'),
  },
  {
    id: 'houria', title: b('ما وراء حورية', 'Beyond Houria'), kind: 'story', display: 'flipbook', dir: 'rtl',
    blurb: b('قصة مصوّرة بالأبيض والأسود واللون عن حورية وما وراءها.', 'A picture story in black and white and colour about Houria and what lies beyond her.'),
    cover: img('h_title'), visible: true, order: 2,
    pages: pages(14, 'h_title', 'h_camera', 'h_winter', 'h_running', 'h_clock', 'h_therapy', 'h_potions', 'h_desk', 'h_cards', 'h_camel'),
  },
  {
    id: 'scroll-demo', title: b('قصة طويلة (مثال)', 'Vertical story (example)'), kind: 'story', display: 'strip', dir: 'rtl',
    blurb: b('تُقرأ بالتمرير من الأعلى إلى الأسفل. أنسب للموبايل.', 'Read by scrolling from top to bottom. Best on a phone.'),
    cover: img('h_winter'), visible: true, order: 3, example: true,
    pages: pages(6, 'h_winter', 'h_running', 'h_clock', 'h_therapy', 'h_potions', 'h_desk'),
  },
  {
    id: 'film-demo', title: b('ستوريبورد (مثال)', 'Storyboard (example)'), kind: 'storyboard', display: 'film', dir: 'rtl',
    blurb: b('لقطات متتابعة بإطار سينمائي، ومعها نوع اللقطة ومدتها.', 'Sequential shots in a cinema frame, each with its shot type and length.'),
    cover: img('choco_r1'), visible: true, order: 4, example: true,
    pages: [
      { image: img('choco_r1'), text: b('الطفل يقف أمام مصنع الشوكولاتة.', 'The boy stands in front of the chocolate factory.'), shot: 'wide', sec: 4 },
      { image: img('choco_l1'), text: b('يفتح الباب الكبير ببطء.', 'He slowly opens the big door.'), shot: 'medium', sec: 3 },
      { image: img('choco_r2'), text: b('عيناه تلمعان من الدهشة.', 'His eyes sparkle with wonder.'), shot: 'close', sec: 2 },
      { image: img('choco_l2'), text: b('النهر الذي يجري بالشوكولاتة.', 'The river flowing with chocolate.'), shot: 'wide', sec: 5 },
      { image: img('choco_r3'), text: b('يتذوّق أول قطعة.', 'He tastes the first piece.'), shot: 'close', sec: 3 },
      { image: img('choco_l3'), text: b('ابتسامة كبيرة.', 'A big smile.'), shot: 'close', sec: 2 },
    ],
  },
  {
    id: 'grid-demo', title: b('لوحة مشاهد (مثال)', 'Scene board (example)'), kind: 'storyboard', display: 'grid', dir: 'rtl',
    blurb: b('كل المشاهد على لوحة واحدة، وبالضغط على مشهد يكبر.', 'All the scenes on one board, and clicking a scene enlarges it.'),
    cover: img('h_potions'), visible: true, order: 5, example: true,
    pages: pages(10, 'h_cards', 'h_camel', 'h_potions', 'h_winter', 'h_clock', 'h_therapy', 'h_running', 'h_desk', 'h_camera', 'h_title'),
  },
];

export const GAMES = [
  { id: 'game1', title: b('[اسم اللعبة ١]', '[Game name 1]'), desc: b('[وصف قصير: عن ماذا اللعبة وكيف تُلعب]', '[Short game description: what it is about and how it is played]'), genre: '[Genre]', platform: '[Platform]', engine: '[Engine]', url: '', cover: '', theme: 'meadow', visible: true, order: 1 },
  { id: 'game2', title: b('[اسم اللعبة ٢]', '[Game name 2]'), desc: b('[وصف قصير: عن ماذا اللعبة وكيف تُلعب]', '[Short game description: what it is about and how it is played]'), genre: '[Genre]', platform: '[Platform]', engine: '[Engine]', url: '', cover: '', theme: 'night', visible: true, order: 2 },
];

export const WORKS = [
  { id: 'w1', title: b('Golden Rose', 'Golden Rose'), image: '', visible: true, order: 1 },
  { id: 'w2', title: b('leluxe', 'leluxe'), image: '', visible: true, order: 2 },
  { id: 'w3', title: b('تصميم هودي', 'Hoodie design'), image: '', visible: true, order: 3 },
  { id: 'w4', title: b('بانرات', 'Banners'), image: '', visible: true, order: 4 },
  { id: 'w5', title: b('أساور', 'Bracelets'), image: '', visible: true, order: 5 },
  { id: 'w6', title: b('ثيم موقع فيفا', 'FIFA website theme'), image: '', visible: true, order: 6 },
];

export const SAMPLE_ORDERS = [
  { id: 'o7', code: 'BK-000007', kind: 'print', status: 'new', paymentStatus: 'unpaid', total: 205, createdAt: Date.now() - 3600e3, customer: { name: 'Sara', whatsapp: '0590000001', city: 'Nablus', delivery: 'address', address: '', notes: '' }, items: [{ title: 'Girl with umbrella', size: 'A4', qty: 2, price: 45 }, { title: 'Sway with me', size: 'A3', qty: 1, price: 80 }] },
  { id: 'o6', code: 'BK-000006', kind: 'print', status: 'progress', paymentStatus: 'unpaid', total: 25, createdAt: Date.now() - 26 * 3600e3, customer: { name: 'Mona', whatsapp: '0590000002', city: 'Ramallah', delivery: 'pickup', address: '', notes: '' }, items: [{ title: 'Family', size: 'A5', qty: 1, price: 25 }] },
  { id: 'o5', code: 'BK-000005', kind: 'portrait', status: 'progress', paymentStatus: 'unpaid', total: 120, createdAt: Date.now() - 30 * 3600e3, customer: { name: 'Reem', whatsapp: '0590000003', city: 'Nablus', delivery: 'pickup', address: '', notes: '' }, items: [{ title: 'Half body', size: '', qty: 1, price: 120 }] },
];
