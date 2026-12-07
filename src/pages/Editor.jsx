import { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Image as ImageIcon, Wand2, Undo, Redo, Eraser, Settings, Layout, X, AlertCircle, Brush } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import CutoutCanvas from '../components/editor/CutoutCanvas';
import useSeo from '../seo/useSeo';
import { pageSeo } from '../seo/site';

// Optional: set VITE_BG_API_URL (e.g. http://localhost:5050/remove-bg) to use a
// backgroundremover server. When it is not set, removal runs in the browser.
const API_URL = import.meta.env.VITE_BG_API_URL;

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp']
};

// Everything the user can change, kept in history for undo / redo.
// imageUrl is the manually touched-up cutout (null = the AI result).
const DEFAULT_EDIT = {
  bgColor: 'transparent', effect: '', brightness: 100, contrast: 100, saturation: 100,
  imageUrl: null, ratio: 'original', padding: 0, shadow: false,
};

const CHECKERBOARD = 'conic-gradient(#e5e5f7 90deg, #ffffff 90deg 180deg, #e5e5f7 180deg 270deg, #ffffff 270deg)';

const bgOptions = [
  { name: 'Transparent', value: 'transparent' },
  { name: 'White', value: '#ffffff' },
  { name: 'Black', value: '#000000' },
  { name: 'Pink', value: '#ff4fa3' },
  { name: 'Purple', value: '#7b61ff' },
  { name: 'Blue', value: '#3b82f6' },
];

const effectOptions = [
  { name: 'Original', value: '' },
  { name: 'Grayscale', value: 'grayscale(100%)' },
  { name: 'Sepia', value: 'sepia(100%)' },
  { name: 'Blur', value: 'blur(4px)' },
];

const adjustOptions = [
  { key: 'brightness', label: 'Brightness' },
  { key: 'contrast', label: 'Contrast' },
  { key: 'saturation', label: 'Saturation' },
];

const ratioOptions = [
  { value: 'original', label: 'Original', ratio: null },
  { value: '1:1', label: 'Square 1:1', ratio: 1 },
  { value: '4:5', label: 'Portrait 4:5', ratio: 4 / 5 },
  { value: '9:16', label: 'Story 9:16', ratio: 9 / 16 },
  { value: '16:9', label: 'Landscape 16:9', ratio: 16 / 9 },
];

const buildFilter = (edit) => {
  const parts = [];
  if (edit.effect) parts.push(edit.effect);
  if (edit.brightness !== 100) parts.push(`brightness(${edit.brightness}%)`);
  if (edit.contrast !== 100) parts.push(`contrast(${edit.contrast}%)`);
  if (edit.saturation !== 100) parts.push(`saturate(${edit.saturation}%)`);
  return parts.join(' ') || 'none';
};

// Shadow size as a fraction of the artboard's shorter side, so preview and export match
const SHADOW = { offset: 0.02, blur: 0.04, color: 'rgba(0,0,0,0.35)' };
const shadowFilter = (edit, minSide) =>
  edit.shadow ? ` drop-shadow(0 ${Math.round(minSide * SHADOW.offset)}px ${Math.round(minSide * SHADOW.blur)}px ${SHADOW.color})` : '';

const aspectRatioOf = (edit, imgSize) =>
  ratioOptions.find((r) => r.value === edit.ratio)?.ratio || (imgSize ? imgSize.w / imgSize.h : 1);

// Free a list of blob URLs held in a ref
const revokeAll = (urlsRef) => {
  urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  urlsRef.current = [];
};

const rejectionMessage = (rejections) => {
  const code = rejections?.[0]?.errors?.[0]?.code;
  if (code === 'file-too-large') return 'That image is larger than 20MB. Please choose a smaller file.';
  if (code === 'file-invalid-type') return 'Unsupported file type. Please upload a JPG, PNG or WEBP image.';
  if (code === 'too-many-files') return 'Please upload one image at a time.';
  return 'That file could not be used. Please try another image.';
};

const removeBackground = async (imageFile, onProgress) => {
  if (API_URL) {
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('model', 'u2net');
    formData.append('alpha_matting', 'false'); // Off because it destroys hard-edged logos
    const response = await axios.post(API_URL, formData, { responseType: 'blob' });
    return response.data;
  }

  // In-browser removal: the model is downloaded once, then cached by the browser.
  const { removeBackground: imglyRemove } = await import('@imgly/background-removal');
  // CPU only: WebGPU on some devices (e.g. iOS Safari, some graphics drivers) returns a
  // black image without any error. The CPU is multi-threaded thanks to the COOP/COEP headers.
  // Phones use the half-precision model, which fits in phone memory; computers use the
  // full-precision 'isnet' model, the most accurate this library offers.
  const ua = navigator.userAgent;
  const isMobile = navigator.userAgentData?.mobile
    || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
    || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return imglyRemove(imageFile, {
    model: isMobile ? 'isnet_fp16' : 'isnet',
    device: 'cpu',
    output: { format: 'image/png', quality: 1 },
    progress: (key, current, total) => {
      if (key.startsWith('fetch') && total) {
        // After the download, the AI takes a few seconds to start: say so instead of "100%"
        onProgress(current >= total
          ? 'Starting the AI… this can take a little while'
          : `Downloading AI model… ${Math.round((current / total) * 100)}%`);
      } else if (key.startsWith('compute')) {
        onProgress('Removing background…');
      }
    },
  });
};

const Editor = () => {
  const location = useLocation();
  useSeo(pageSeo('/editor'));
  const [originalUrl, setOriginalUrl] = useState(null);
  const [processedUrl, setProcessedUrl] = useState(null);
  const [imgSize, setImgSize] = useState(null); // natural size of the photo
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('Removing background…');
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upload'); // upload -> edit
  const [activeMenu, setActiveMenu] = useState(null); // 'background', 'effects', 'cutout', 'adjust', 'design'
  const [brushMode, setBrushMode] = useState('erase');
  const [brushSize, setBrushSize] = useState(30);
  const [stageSize, setStageSize] = useState(null);
  // Edit history for undo / redo. lastKey groups slider drags into one step.
  const [history, setHistory] = useState({ stack: [DEFAULT_EDIT], index: 0, lastKey: null });
  const requestId = useRef(0);
  const cutoutUrls = useRef([]); // blob URLs made by the cutout brush, freed on reset
  const stageObserver = useRef(null);

  const edit = history.stack[history.index];
  const canUndo = history.index > 0;
  const canRedo = history.index < history.stack.length - 1;
  const currentImage = edit.imageUrl || processedUrl;

  const applyEdit = (patch, groupKey = null) => {
    setHistory((h) => {
      const next = { ...h.stack[h.index], ...patch };
      if (groupKey && h.lastKey === groupKey && h.index > 0) {
        const stack = [...h.stack.slice(0, h.index), next];
        return { stack, index: h.index, lastKey: groupKey };
      }
      const stack = [...h.stack.slice(0, h.index + 1), next];
      return { stack, index: stack.length - 1, lastKey: groupKey };
    });
  };

  const undo = () => setHistory((h) => (h.index > 0 ? { ...h, index: h.index - 1, lastKey: null } : h));
  const redo = () => setHistory((h) => (h.index < h.stack.length - 1 ? { ...h, index: h.index + 1, lastKey: null } : h));

  // Free blob URLs when they are replaced or the page closes
  useEffect(() => () => { if (originalUrl) URL.revokeObjectURL(originalUrl); }, [originalUrl]);
  useEffect(() => () => { if (processedUrl) URL.revokeObjectURL(processedUrl); }, [processedUrl]);
  useEffect(() => () => revokeAll(cutoutUrls), []);

  // Natural size of the photo (the cutout has the same size)
  useEffect(() => {
    if (!originalUrl) return undefined;
    let cancelled = false;
    const img = new Image();
    img.onload = () => { if (!cancelled) setImgSize({ w: img.naturalWidth, h: img.naturalHeight }); };
    img.src = originalUrl;
    return () => { cancelled = true; };
  }, [originalUrl]);

  // Track the canvas area so the artboard can be fitted inside it.
  // A callback ref, because the canvas mounts only after the upload screen's exit animation.
  const stageRef = useCallback((node) => {
    stageObserver.current?.disconnect();
    stageObserver.current = null;
    if (!node) return;
    const ro = new ResizeObserver(([entry]) => {
      setStageSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(node);
    stageObserver.current = ro;
  }, []);

  const loadFile = useCallback(async (imageFile) => {
    const id = ++requestId.current;
    revokeAll(cutoutUrls);
    setOriginalUrl(URL.createObjectURL(imageFile));
    setProcessedUrl(null);
    setImgSize(null);
    setError(null);
    setHistory({ stack: [DEFAULT_EDIT], index: 0, lastKey: null });
    setActiveMenu(null);
    setActiveTab('edit');
    setProgressText('Removing background…');
    setIsProcessing(true);

    try {
      const blob = await removeBackground(imageFile, (text) => {
        if (id === requestId.current) setProgressText(text);
      });
      if (id !== requestId.current) return; // a newer image was uploaded meanwhile
      setProcessedUrl(URL.createObjectURL(blob));
    } catch (err) {
      if (id !== requestId.current) return;
      console.error('Background removal failed:', err);
      setError(
        API_URL
          ? 'Could not reach the background removal server. Make sure it is running and try again.'
          : 'Background removal failed. Check your internet connection (the AI model is downloaded on first use) and try again.'
      );
      setActiveTab('upload');
    } finally {
      if (id === requestId.current) setIsProcessing(false);
    }
  }, []);

  // A file (from the Home page) or a template image can be passed in via router state
  useEffect(() => {
    const state = location.state;
    if (!state?.file && !state?.templateUrl) return;
    // Clear state so it doesn't trigger again on reload
    window.history.replaceState({}, document.title);

    if (state.file) {
      loadFile(state.file);
      return;
    }
    fetch(state.templateUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => loadFile(new File([blob], 'template.jpg', { type: blob.type || 'image/jpeg' })))
      .catch(() => setError('Could not load that template. Please try again or upload your own image.'));
  }, [location.state, loadFile]);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) loadFile(acceptedFiles[0]);
  }, [loadFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => setError(rejectionMessage(rejections)),
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
  });

  const resetEditor = () => {
    requestId.current++;
    revokeAll(cutoutUrls);
    setIsProcessing(false);
    setActiveTab('upload');
    setActiveMenu(null);
    setOriginalUrl(null);
    setProcessedUrl(null);
    setImgSize(null);
    setError(null);
    setHistory({ stack: [DEFAULT_EDIT], index: 0, lastKey: null });
  };

  const handleCutoutStroke = (url) => {
    cutoutUrls.current.push(url);
    applyEdit({ imageUrl: url });
  };

  const downloadImage = () => {
    if (!currentImage) return;

    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth;
      const natH = img.naturalHeight;
      const ratio = aspectRatioOf(edit, { w: natW, h: natH });
      const inner = 1 - 2 * edit.padding;
      // Size the output so the subject keeps its full resolution
      const W = Math.round(Math.max(natW, natH * ratio) / inner);
      const H = Math.round(W / ratio);

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      if (edit.bgColor !== 'transparent') {
        ctx.fillStyle = edit.bgColor;
        ctx.fillRect(0, 0, W, H);
      }

      // Fit the subject inside the padded box, centred
      const boxW = W * inner;
      const boxH = H * inner;
      const scale = Math.min(boxW / natW, boxH / natH);
      const dw = natW * scale;
      const dh = natH * scale;

      ctx.filter = buildFilter(edit) + shadowFilter(edit, Math.min(W, H));
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.filter = 'none';

      const link = document.createElement('a');
      link.download = `pinkcut_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.onerror = () => setError('Could not prepare the download. Please try again.');
    img.src = currentImage;
  };

  const toggleMenu = (name) => setActiveMenu(activeMenu === name ? null : name);
  const toolClass = (active) =>
    `flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${active ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`;
  const isAdjusted = edit.brightness !== 100 || edit.contrast !== 100 || edit.saturation !== 100;
  const isDesigned = edit.ratio !== 'original' || edit.padding > 0 || edit.shadow;
  const isCutting = activeMenu === 'cutout' && Boolean(currentImage) && !isProcessing;

  // Artboard: the output image, fitted inside the canvas area
  let artboard = null;
  if (stageSize && imgSize) {
    const ratio = aspectRatioOf(edit, imgSize);
    const availW = Math.max(0, stageSize.w - 48);
    const availH = Math.max(0, stageSize.h - 48);
    const w = Math.min(availW, availH * ratio);
    artboard = { w, h: w / ratio };
  }
  const previewFilter = artboard ? buildFilter(edit) + shadowFilter(edit, Math.min(artboard.w, artboard.h)) : 'none';

  const popoverMotion = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95 },
  };
  const popoverClass = 'absolute top-full left-1/2 -translate-x-1/2 mt-4 bg-[#1a1a24] border border-white/10 rounded-2xl p-4 glass-panel shadow-2xl z-50';

  return (
    <div className="shrink-0 flex flex-col h-[calc(100vh-64px)] min-h-[560px] overflow-hidden bg-[#0a0a0c]">

      <h1 className="sr-only">Remove the background from an image – free online editor</h1>

      {/* MAIN CANVAS AREA */}
      <div className="flex-1 relative flex flex-col overflow-hidden bg-[#0f0f12]">

        {/* TOP TOOLBAR */}
        {activeTab === 'edit' && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-5xl px-4 flex justify-center">
            <div className="flex items-center bg-[#1a1a24] border border-white/10 rounded-full px-2 py-2 glass-panel shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">

               {/* Tool Buttons */}
               <div className="flex items-center gap-1 px-2 border-r border-white/10">

                 {/* CUTOUT */}
                 <div className="relative">
                   <button onClick={() => toggleMenu('cutout')} disabled={!processedUrl} className={toolClass(activeMenu === 'cutout' || Boolean(edit.imageUrl))}>
                     <Eraser size={16} /> <span className="hidden md:inline">Cutout</span>
                   </button>
                   <AnimatePresence>
                     {activeMenu === 'cutout' && (
                       <motion.div {...popoverMotion} className={`${popoverClass} w-64 flex flex-col gap-3`}>
                         <div className="flex items-center justify-between">
                           <span className="text-sm font-bold text-white">Refine cutout</span>
                           <button onClick={() => setActiveMenu(null)} className="text-gray-400 hover:text-white" title="Done"><X size={16} /></button>
                         </div>
                         <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/30">
                           {[
                             { value: 'erase', label: 'Erase', Icon: Eraser },
                             { value: 'restore', label: 'Restore', Icon: Brush },
                           ].map((tool) => (
                             <button
                               key={tool.value}
                               onClick={() => setBrushMode(tool.value)}
                               aria-pressed={brushMode === tool.value}
                               className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${brushMode === tool.value ? 'bg-[#ff4fa3] text-white' : 'text-gray-400 hover:text-white'}`}
                             >
                               <tool.Icon size={14} /> {tool.label}
                             </button>
                           ))}
                         </div>
                         <label className="flex flex-col gap-1 text-xs text-gray-300">
                           <span className="flex justify-between">Brush size<span className="text-gray-500">{brushSize}px</span></span>
                           <input type="range" min="5" max="120" value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="accent-[#ff4fa3]" />
                         </label>
                         <p className="text-[11px] leading-snug text-gray-500">Paint on the image to erase leftovers or bring back missing parts. Each stroke can be undone.</p>
                         {edit.imageUrl && (
                           <button onClick={() => applyEdit({ imageUrl: null })} className="text-xs font-bold text-gray-400 hover:text-[#ff4fa3] self-start">
                             Reset to AI cutout
                           </button>
                         )}
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </div>

                 {/* BACKGROUND */}
                 <div className="relative">
                   <button onClick={() => toggleMenu('background')} className={toolClass(activeMenu === 'background' || edit.bgColor !== 'transparent')}>
                     <ImageIcon size={16} /> <span className="hidden md:inline">Background</span>
                   </button>
                   <AnimatePresence>
                     {activeMenu === 'background' && (
                       <motion.div {...popoverMotion} className={`${popoverClass} w-64 flex flex-col gap-3`}>
                         <div className="flex items-center justify-between mb-2">
                           <span className="text-sm font-bold text-white">Background Color</span>
                           <button onClick={() => setActiveMenu(null)} className="text-gray-400 hover:text-white"><X size={16} /></button>
                         </div>
                         <div className="grid grid-cols-4 gap-2">
                           {bgOptions.map((bg) => (
                             <button
                               key={bg.name}
                               onClick={() => applyEdit({ bgColor: bg.value })}
                               className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${
                                 edit.bgColor === bg.value ? 'border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]' : 'border-white/10'
                               }`}
                               style={{
                                  background: bg.value === 'transparent' ? 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/ENAEAiEASBOMAhiQpoEigAEEBgBB6wsR21hBZwAAAABJRU5ErkJggg==")' : bg.value,
                               }}
                               title={bg.name}
                             />
                           ))}
                           <label
                             title="Custom color"
                             className="relative w-10 h-10 rounded-full border-2 border-white/10 cursor-pointer overflow-hidden transition-transform hover:scale-110"
                             style={{ background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }}
                           >
                             <input
                               type="color"
                               value={edit.bgColor.startsWith('#') ? edit.bgColor : '#ffffff'}
                               onChange={(e) => applyEdit({ bgColor: e.target.value }, 'bgCustom')}
                               className="absolute inset-0 opacity-0 cursor-pointer"
                             />
                           </label>
                         </div>
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </div>

                 {/* EFFECTS */}
                 <div className="relative">
                   <button onClick={() => toggleMenu('effects')} className={toolClass(activeMenu === 'effects' || edit.effect !== '')}>
                     <Wand2 size={16} /> <span className="hidden md:inline">Effects</span>
                   </button>
                   <AnimatePresence>
                     {activeMenu === 'effects' && (
                       <motion.div {...popoverMotion} className={`${popoverClass} w-48 flex flex-col gap-2`}>
                         {effectOptions.map((fx) => (
                           <button
                             key={fx.name}
                             onClick={() => applyEdit({ effect: fx.value })}
                             className={`text-sm text-left px-3 py-2 hover:bg-white/10 rounded-lg ${edit.effect === fx.value ? 'bg-white/10 text-white' : ''}`}
                           >
                             {fx.name}
                           </button>
                         ))}
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </div>

                 {/* ADJUST */}
                 <div className="relative">
                   <button onClick={() => toggleMenu('adjust')} className={toolClass(activeMenu === 'adjust' || isAdjusted)}>
                     <Settings size={16} /> <span className="hidden md:inline">Adjust</span>
                   </button>
                   <AnimatePresence>
                     {activeMenu === 'adjust' && (
                       <motion.div {...popoverMotion} className={`${popoverClass} w-64 flex flex-col gap-4`}>
                         <div className="flex items-center justify-between">
                           <span className="text-sm font-bold text-white">Adjust</span>
                           <button
                             onClick={() => applyEdit({ brightness: 100, contrast: 100, saturation: 100 })}
                             disabled={!isAdjusted}
                             className="text-xs font-bold text-gray-400 hover:text-[#ff4fa3] disabled:opacity-40 disabled:hover:text-gray-400"
                           >
                             Reset
                           </button>
                         </div>
                         {adjustOptions.map(({ key, label }) => (
                           <label key={key} className="flex flex-col gap-1 text-xs text-gray-300">
                             <span className="flex justify-between">{label}<span className="text-gray-500">{edit[key]}%</span></span>
                             <input
                               type="range"
                               min="0"
                               max="200"
                               value={edit[key]}
                               onChange={(e) => applyEdit({ [key]: Number(e.target.value) }, key)}
                               className="accent-[#ff4fa3]"
                             />
                           </label>
                         ))}
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </div>

                 {/* DESIGN */}
                 <div className="relative">
                   <button onClick={() => toggleMenu('design')} className={toolClass(activeMenu === 'design' || isDesigned)}>
                     <Layout size={16} /> <span className="hidden md:inline">Design</span>
                   </button>
                   <AnimatePresence>
                     {activeMenu === 'design' && (
                       <motion.div {...popoverMotion} className={`${popoverClass} w-72 flex flex-col gap-4`}>
                         <div className="flex items-center justify-between">
                           <span className="text-sm font-bold text-white">Design</span>
                           <button
                             onClick={() => applyEdit({ ratio: 'original', padding: 0, shadow: false })}
                             disabled={!isDesigned}
                             className="text-xs font-bold text-gray-400 hover:text-[#ff4fa3] disabled:opacity-40 disabled:hover:text-gray-400"
                           >
                             Reset
                           </button>
                         </div>
                         <div className="flex flex-col gap-2">
                           <span className="text-xs text-gray-300">Canvas size</span>
                           <div className="grid grid-cols-2 gap-1.5">
                             {ratioOptions.map((r) => (
                               <button
                                 key={r.value}
                                 onClick={() => applyEdit({ ratio: r.value })}
                                 aria-pressed={edit.ratio === r.value}
                                 className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${edit.ratio === r.value ? 'border-[#ff4fa3] bg-[#ff4fa3]/15 text-white' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'}`}
                               >
                                 {r.label}
                               </button>
                             ))}
                           </div>
                         </div>
                         <label className="flex flex-col gap-1 text-xs text-gray-300">
                           <span className="flex justify-between">Padding<span className="text-gray-500">{Math.round(edit.padding * 100)}%</span></span>
                           <input
                             type="range"
                             min="0"
                             max="30"
                             value={Math.round(edit.padding * 100)}
                             onChange={(e) => applyEdit({ padding: Number(e.target.value) / 100 }, 'padding')}
                             className="accent-[#ff4fa3]"
                           />
                         </label>
                         <label className="flex items-center justify-between text-xs text-gray-300 cursor-pointer">
                           Drop shadow
                           <input
                             type="checkbox"
                             checked={edit.shadow}
                             onChange={(e) => applyEdit({ shadow: e.target.checked })}
                             className="w-4 h-4 accent-[#ff4fa3]"
                           />
                         </label>
                       </motion.div>
                     )}
                   </AnimatePresence>
                 </div>
               </div>

               {/* Undo / Redo */}
               <div className="flex items-center gap-1 px-4 border-r border-white/10">
                 <button
                   onClick={undo}
                   disabled={!canUndo}
                   title="Undo"
                   className="p-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-colors disabled:text-gray-600 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                 >
                   <Undo size={16} />
                 </button>
                 <button
                   onClick={redo}
                   disabled={!canRedo}
                   title="Redo"
                   className="p-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-colors disabled:text-gray-600 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                 >
                   <Redo size={16} />
                 </button>
               </div>

               {/* Download */}
               <div className="px-2 pl-4">
                 <button
                   onClick={downloadImage}
                   disabled={!currentImage || isProcessing}
                   className="btn-primary px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(255,79,163,0.3)] hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
                 >
                   Download HD
                 </button>
               </div>

            </div>
          </div>
        )}

        <div className="flex-1 w-full h-full p-6 md:p-12 overflow-hidden flex items-center justify-center relative">

          <AnimatePresence mode="wait">
            {/* STATE 1: UPLOAD ZONE */}
            {activeTab === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-4xl"
              >
                {error && (
                  <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-200">
                    <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
                    <p className="flex-1">{error}</p>
                    <button onClick={() => setError(null)} className="text-red-300 hover:text-white" title="Dismiss"><X size={16} /></button>
                  </div>
                )}

                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-[2.5rem] p-16 md:p-24 text-center cursor-pointer transition-all duration-300 glass-panel relative overflow-hidden group ${
                    isDragActive ? 'border-[#ff4fa3] bg-[#ff4fa3]/10 shadow-[0_0_50px_rgba(255,79,163,0.3)]' : 'border-white/10 hover:border-[#ff4fa3]/50 hover:bg-[#1a1a24]/80 hover:shadow-[0_0_40px_rgba(255,79,163,0.1)]'
                  }`}
                >
                  {/* Background Glows */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#ff4fa3] blur-[120px] opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none"></div>

                  <input {...getInputProps()} />

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-28 h-28 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-8 shadow-inner border border-white/5 group-hover:scale-110 transition-transform duration-500">
                      <UploadCloud size={48} className={isDragActive ? "text-[#ff4fa3]" : "text-gray-300 group-hover:text-[#ff4fa3] transition-colors"} />
                    </div>

                    <h3 className="text-3xl md:text-4xl font-extrabold mb-4 text-white">Drag & Drop Image</h3>
                    <p className="text-gray-400 text-lg mb-10">or click to browse from your computer</p>

                    <button type="button" className="btn-primary px-10 py-5 rounded-2xl text-xl font-bold flex items-center gap-3 shadow-[0_0_30px_rgba(255,79,163,0.4)] group-hover:shadow-[0_0_50px_rgba(255,79,163,0.6)] transition-all">
                      <UploadCloud size={24} />
                      Select Image to Edit
                    </button>

                    <div className="mt-12 flex items-center gap-6 text-sm font-medium text-gray-500">
                      <div className="flex items-center gap-2">
                        <ImageIcon size={16} />
                        <span>JPG, PNG, WEBP</span>
                      </div>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                      <div>Up to 20MB</div>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                      <div className="text-[#ff4fa3]">100% Free</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STATE 2: CANVAS / PROCESSING */}
            {activeTab === 'edit' && (
              <div className="w-full self-stretch min-h-0 flex flex-col items-center justify-center pt-24 pb-8">

                {/* Canvas area */}
                <motion.div
                  key="canvas"
                  ref={stageRef}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-3xl flex-1 min-h-0 flex items-center justify-center relative rounded-[2rem] overflow-hidden bg-white/5 border border-white/10 shadow-2xl"
                >
                  {/* Artboard = what the downloaded PNG will look like */}
                  {artboard && (
                    <div
                      className="relative shadow-xl"
                      style={{
                        width: artboard.w,
                        height: artboard.h,
                        backgroundImage: edit.bgColor === 'transparent' ? CHECKERBOARD : 'none',
                        backgroundColor: edit.bgColor !== 'transparent' ? edit.bgColor : '#ffffff',
                        backgroundSize: '24px 24px',
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      <div
                        className="absolute flex items-center justify-center"
                        style={{ inset: `${edit.padding * 100}%` }}
                      >
                        {isCutting ? (
                          <CutoutCanvas
                            imageUrl={currentImage}
                            originalUrl={originalUrl}
                            mode={brushMode}
                            brushSize={brushSize}
                            filter={buildFilter(edit)}
                            onStroke={handleCutoutStroke}
                          />
                        ) : (!isProcessing && currentImage) ? (
                          <img
                            src={currentImage}
                            alt="Processed"
                            className="max-w-full max-h-full object-contain"
                            style={{ filter: previewFilter }}
                          />
                        ) : (
                          originalUrl && <img src={originalUrl} alt="Original" className="max-w-full max-h-full object-contain opacity-50 blur-sm" />
                        )}
                      </div>
                    </div>
                  )}

                  {/* Processing Spinner / Loading State */}
                  {isProcessing && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0f0f12]/80 backdrop-blur-sm">
                      <div className="w-16 h-16 border-4 border-white/10 border-t-[#ff4fa3] rounded-full animate-spin mb-4"></div>
                      <p className="text-[#ff4fa3] font-medium tracking-wide animate-pulse">{progressText}</p>
                      <p className="text-gray-500 text-sm mt-2 max-w-xs text-center">The first image takes longer while the AI model loads.</p>
                    </div>
                  )}
                </motion.div>

                {/* Bottom Controls */}
                <div className="mt-8 flex items-center gap-4">
                  <button
                    onClick={resetEditor}
                    className="w-12 h-12 rounded-full bg-white text-black font-bold text-2xl flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                    title="Upload New Image"
                  >
                    +
                  </button>
                  <div className="relative group cursor-pointer">
                    <div className="w-12 h-12 rounded-xl border-2 border-[#3b82f6] overflow-hidden bg-white/10">
                      {originalUrl && <img src={originalUrl} className="w-full h-full object-cover" alt="thumb" />}
                    </div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <div className="w-2 h-2 bg-[#ff4fa3] rounded-full"></div>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
};

export default Editor;
