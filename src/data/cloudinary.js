// Image helpers. Real mode: unsigned upload to Cloudinary. Demo mode: a small data URL kept in the browser.
const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD;
const presetAdmin = import.meta.env.VITE_CLOUDINARY_PRESET_ADMIN;
const presetCustomer = import.meta.env.VITE_CLOUDINARY_PRESET_CUSTOMER;

export const hasCloud = !!(cloud && presetAdmin);

// Without Cloudinary the picture has to live inside the database document (1 MB for the whole document).
// So it is saved as large as it can be: the biggest size and quality that still fit into the budget (characters).
function load(file) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => res(im); im.src = r.result; };
    r.readAsDataURL(file);
  });
}
async function shrink(file, max = 2000, budget = 700000) {
  const im = await load(file);
  let side = Math.min(max, Math.max(im.width, im.height)), best = '';
  for (let tries = 0; tries < 8; tries++) {
    const k = Math.min(1, side / Math.max(im.width, im.height));
    const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    for (const q of [0.9, 0.84, 0.78, 0.7]) { best = c.toDataURL('image/jpeg', q); if (best.length <= budget) return best; }
    side = Math.round(side * 0.82);
  }
  return best;
}

// kind: 'admin' (her drawings) or 'customer' (reference photos)
export async function uploadImage(file, kind = 'admin', opts = {}) {
  const preset = kind === 'admin' ? presetAdmin : presetCustomer;
  if (!cloud || !preset) return shrink(file, kind === 'admin' ? (opts.max || 2000) : 1000, kind === 'admin' ? (opts.budget || 700000) : 150000);
  if (file.size > (kind === 'admin' ? 10 : 8) * 1024 * 1024) throw new Error('size');
  const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
  fd.append('folder', kind === 'admin' ? 'portfolio' : 'customer-refs');
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error('upload');
  return (await r.json()).secure_url;
}

// Resize and convert on the fly for Cloudinary images (twice the size for sharp screens). Local images are returned as they are.
export const img = (url, w = 600) => {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) return url.replace('/upload/', `/upload/f_auto,q_auto:good,w_${Math.min(2400, w * 2)}/`);
  return url;
};
