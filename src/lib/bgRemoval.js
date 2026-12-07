import axios from 'axios';

// Optional: set VITE_BG_API_URL (e.g. http://localhost:5050/remove-bg) to use a
// backgroundremover server. When it is not set, removal runs in the browser.
export const API_URL = import.meta.env.VITE_BG_API_URL;

// CPU only: WebGPU on some devices (e.g. iOS Safari, some graphics drivers) returns a
// black image without any error. The CPU is multi-threaded thanks to the COOP/COEP headers.
// Phones use the half-precision model, which fits in phone memory; computers use the
// full-precision 'isnet' model, the most accurate this library offers.
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
const isMobile = (typeof navigator !== 'undefined' && navigator.userAgentData?.mobile)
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

export const removeBackground = async (imageFile, onProgress) => {
  if (API_URL) {
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('model', 'u2net');
    formData.append('alpha_matting', 'false'); // Off because it destroys hard-edged logos
    const response = await axios.post(API_URL, formData, { responseType: 'blob' });
    return response.data;
  }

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
