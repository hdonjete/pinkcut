import axios from 'axios';

// VITE_BG_API_URL: the background removal service (server/), e.g. /api/remove-bg.
// It is tried first; if it is not set, busy, too slow or down, removal runs in the
// browser instead. Production sets it in .env.production.
export const API_URL = import.meta.env.VITE_BG_API_URL;

// CPU only: WebGPU on some devices (e.g. iOS Safari, some graphics drivers) returns a
// black image without any error. The CPU is multi-threaded thanks to the COOP/COEP headers.
// Phones use the half-precision model, which fits in phone memory; computers use the
// full-precision 'isnet' model, the most accurate this library offers.
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
export const isMobile = (typeof navigator !== 'undefined' && navigator.userAgentData?.mobile)
  || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
  || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);

// The library keeps the loaded model per settings, so preloadModel() and
// removeBackground() must pass this same object. Progress is forwarded to whoever
// is listening now, because the model may have started loading before the upload.
let progressListener = null;
const CONFIG = {
  model: isMobile ? 'isnet_fp16' : 'isnet',
  device: 'cpu',
  output: { format: 'image/png', quality: 1 },
  progress: (key, current, total) => progressListener?.(key, current, total),
};

let preloading = null;

// Start downloading and starting the AI model before a photo is chosen, so the
// background comes off sooner once it is. Safe to call many times.
export const preloadModel = () => {
  if (API_URL || preloading) return;
  preloading = import('@imgly/background-removal')
    .then(({ preload }) => preload(CONFIG))
    .catch((err) => {
      // removeBackground() will try again and show an error if it still fails
      console.warn('AI model preload failed', err);
      preloading = null;
    });
};

const removeOnServer = async (imageFile, onProgress) => {
  const formData = new FormData();
  formData.append('file', imageFile);
  const response = await axios.post(API_URL, formData, {
    responseType: 'blob',
    timeout: 120000,
    onUploadProgress: (e) => {
      if (e.total && e.loaded < e.total) {
        onProgress(`Uploading… ${Math.round((e.loaded / e.total) * 100)}%`);
      } else {
        onProgress('Removing background… this takes about 20 seconds');
      }
    },
  });
  if (response.data?.type !== 'image/png') throw new Error('Unexpected response from the server');
  return response.data;
};

export const removeBackground = async (imageFile, onProgress) => {
  if (API_URL) {
    try {
      return await removeOnServer(imageFile, onProgress);
    } catch (err) {
      // Busy, too large, offline or timed out: fall back to the in-browser AI
      console.warn('Server background removal failed, using the browser instead', err);
      onProgress('Removing background in your browser…');
    }
  }
  return removeInBrowser(imageFile, onProgress);
};

const removeInBrowser = async (imageFile, onProgress) => {
  progressListener = (key, current, total) => {
    if (key.startsWith('fetch') && total) {
      // After the download, the AI takes a few seconds to start: say so instead of "100%"
      onProgress(current >= total
        ? 'Starting the AI… this can take a little while'
        : `Downloading AI model… ${Math.round((current / total) * 100)}%`);
    } else if (key.startsWith('compute')) {
      onProgress('Removing background…');
    }
  };
  const { removeBackground: imglyRemove } = await import('@imgly/background-removal');
  return imglyRemove(imageFile, CONFIG);
};

// Phones: Safari can run out of memory (and show a black page) when it displays
// full-size 12+ megapixel photos and their cutouts. Shrink photos on phones to at
// most this many pixels on the longest side; computers keep full resolution.
const MOBILE_MAX_SIDE = 2560;

export const fitForDevice = async (file) => {
  if (!isMobile) return file;
  let bitmapUrl;
  try {
    bitmapUrl = URL.createObjectURL(file);
    const img = new Image();
    img.src = bitmapUrl;
    await img.decode(); // the browser applies the camera rotation (EXIF)
    const scale = MOBILE_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight);
    if (scale >= 1) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.src = '';
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.92));
    canvas.width = canvas.height = 0; // free the canvas memory right away (Safari)
    return blob ? new File([blob], file.name, { type }) : file;
  } catch {
    return file; // if anything fails, use the photo as it is
  } finally {
    if (bitmapUrl) URL.revokeObjectURL(bitmapUrl);
  }
};
