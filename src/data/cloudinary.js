// Image helpers. Real mode: unsigned upload to Cloudinary. Demo mode: a small data URL kept in the browser.
const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD;
const presetAdmin = import.meta.env.VITE_CLOUDINARY_PRESET_ADMIN;
const presetCustomer = import.meta.env.VITE_CLOUDINARY_PRESET_CUSTOMER;

function shrink(file, max = 900) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.8));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

// kind: 'admin' (her drawings) or 'customer' (reference photos)
export async function uploadImage(file, kind = 'admin') {
  const preset = kind === 'admin' ? presetAdmin : presetCustomer;
  if (!cloud || !preset) return shrink(file, kind === 'admin' ? 900 : 700);
  if (file.size > (kind === 'admin' ? 10 : 8) * 1024 * 1024) throw new Error('size');
  const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
  fd.append('folder', kind === 'admin' ? 'portfolio' : 'customer-refs');
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error('upload');
  return (await r.json()).secure_url;
}

// Resize and convert on the fly for Cloudinary images. Local images are returned as they are.
export const img = (url, w = 600) => {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) return url.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`);
  return url;
};
