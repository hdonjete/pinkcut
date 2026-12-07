import { useEffect, useRef, useState } from 'react';

// Manual touch-up brush for the cutout.
//  - "erase" makes pixels transparent
//  - "restore" paints pixels back from the original photo
// After every stroke the result is exported as a PNG and handed to onStroke(url),
// so each stroke is a separate undo step in the editor.
const CutoutCanvas = ({ imageUrl, originalUrl, mode, brushSize, filter, onStroke }) => {
  const canvasRef = useRef(null);
  const originalImg = useRef(null);
  const shownUrl = useRef(null); // the image currently drawn on the canvas
  const lastPoint = useRef(null);
  const [cursor, setCursor] = useState(null);

  // The original photo, used by the restore brush
  useEffect(() => {
    const img = new Image();
    img.onload = () => { originalImg.current = img; };
    img.src = originalUrl;
  }, [originalUrl]);

  // (Re)load the cutout whenever it changes from outside (first open, undo, redo)
  useEffect(() => {
    if (imageUrl === shownUrl.current) return undefined;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      shownUrl.current = imageUrl;
    };
    img.src = imageUrl;
    return () => { cancelled = true; };
  }, [imageUrl]);

  const toCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    return { x: (e.clientX - rect.left) * scale, y: (e.clientY - rect.top) * scale, r: (brushSize / 2) * scale };
  };

  const dab = (ctx, x, y, r) => {
    if (mode === 'erase') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const orig = originalImg.current;
    if (!orig) return;
    const canvas = canvasRef.current;
    const sx = orig.naturalWidth / canvas.width;
    const sy = orig.naturalHeight / canvas.height;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.clearRect(x - r, y - r, r * 2, r * 2);
    // Only copy the brush's bounding box from the original, not the whole photo
    ctx.drawImage(orig, (x - r) * sx, (y - r) * sy, r * 2 * sx, r * 2 * sy, x - r, y - r, r * 2, r * 2);
    ctx.restore();
  };

  const strokeTo = (p) => {
    const ctx = canvasRef.current.getContext('2d');
    const from = lastPoint.current || p;
    const dist = Math.hypot(p.x - from.x, p.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / Math.max(1, p.r / 3)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      dab(ctx, from.x + (p.x - from.x) * t, from.y + (p.y - from.y) * t, p.r);
    }
    lastPoint.current = p;
  };

  const updateCursor = (e) => {
    const parent = canvasRef.current.parentElement.getBoundingClientRect();
    setCursor({ x: e.clientX - parent.left, y: e.clientY - parent.top });
  };

  const onPointerDown = (e) => {
    if (!shownUrl.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPoint.current = null;
    strokeTo(toCanvasPoint(e));
  };

  const onPointerMove = (e) => {
    updateCursor(e);
    if (lastPoint.current) strokeTo(toCanvasPoint(e));
  };

  const onPointerUp = () => {
    if (!lastPoint.current) return;
    lastPoint.current = null;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      shownUrl.current = url;
      onStroke(url);
    }, 'image/png');
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setCursor(null)}
        className="max-w-full max-h-full cursor-none"
        style={{ touchAction: 'none', filter }}
        aria-label={`Cutout brush (${mode})`}
      />
      {cursor && (
        <div
          className={`absolute pointer-events-none rounded-full border-2 ${mode === 'erase' ? 'border-[#ff4fa3]' : 'border-emerald-400'} shadow-[0_0_0_1px_rgba(0,0,0,0.5)]`}
          style={{ width: brushSize, height: brushSize, left: cursor.x - brushSize / 2, top: cursor.y - brushSize / 2 }}
        />
      )}
    </>
  );
};

export default CutoutCanvas;
