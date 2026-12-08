"""PinkCut AI background removal service.

Runs the BEN3 model (MIT; its weights include Meta's DINOv3 encoder, DINOv3 License)
with rembg on the CPU. One photo is processed at a time; when too many are waiting
it answers 503 and the website falls back to removing the background in the browser.

Photos are processed in memory only: nothing is written to disk or logged.
"""
import io
import os
import threading

import onnxruntime as ort
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from PIL import Image, ImageOps, UnidentifiedImageError
from rembg import new_session, remove

MODEL = os.environ.get("PINKCUT_MODEL", "ben3")
MAX_BYTES = 20 * 1024 * 1024        # same limit as the website
MAX_PIXELS = 24_000_000             # 24 MP; larger photos fall back to the browser
MAX_WAITING = 3                     # photos allowed to wait for the one running

Image.MAX_IMAGE_PIXELS = MAX_PIXELS

# Memory-saving settings: without them BEN3 needs far more RAM between requests.
opts = ort.SessionOptions()
opts.enable_cpu_mem_arena = False
opts.enable_mem_pattern = False
opts.intra_op_num_threads = int(os.environ.get("PINKCUT_THREADS", "2"))
opts.inter_op_num_threads = 1
session = new_session(MODEL, sess_opts=opts)

run_lock = threading.Lock()
count_lock = threading.Lock()
in_queue = 0

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/health")
def health():
    return {"ok": True, "model": MODEL}


@app.post("/remove-bg")
def remove_bg(file: UploadFile = File(...)):
    global in_queue
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image is larger than 20MB")

    try:
        img = Image.open(io.BytesIO(data))
        if img.width * img.height > MAX_PIXELS:  # checked before decoding the pixels
            raise HTTPException(413, "Image has too many pixels")
        img = ImageOps.exif_transpose(img)  # phone photos: apply the camera rotation
        img.load()
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError):
        raise HTTPException(415, "Unsupported or too large image")

    with count_lock:
        if in_queue > MAX_WAITING:
            raise HTTPException(503, "Busy, try again")
        in_queue += 1
    try:
        with run_lock:
            out = remove(img, session=session)
    finally:
        with count_lock:
            in_queue -= 1

    buf = io.BytesIO()
    out.save(buf, format="PNG", compress_level=3)
    return Response(buf.getvalue(), media_type="image/png", headers={"Cache-Control": "no-store"})
