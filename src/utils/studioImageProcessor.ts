/**
 * Studio Image Processor for Glassware Models
 * Produces consistent 4:3 isolated studio product frames on the exact #dfe3e8 light-gray
 * background used across the Illustrated Professional Catalog (`single_*.jpg`).
 */

export interface PreparedAIImage {
  base64: string;
  mimeType: 'image/jpeg';
  previewDataUrl: string;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر تحميل الصورة للمعالجة.'));
    img.src = src;
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذر قراءة ملف الصورة.'));
      }
    };
    reader.onerror = () => reject(new Error('فشلت قراءة ملف الصورة.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscales any uploaded image file or data URL into a crisp max-768px JPEG
 * ready for fast Gemini multimodal identification.
 */
export async function prepareImageForAIUpload(
  source: File | string,
  maxDim = 768
): Promise<PreparedAIImage> {
  const rawUrl = typeof source === 'string' ? source : await readFileAsDataUrl(source);
  const img = await loadHtmlImage(rawUrl);

  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context unavailable');
  }

  ctx.fillStyle = '#dfe3e8';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  const base64 = dataUrl.split(',')[1] || '';
  return {
    base64,
    mimeType: 'image/jpeg',
    previewDataUrl: dataUrl,
  };
}

/**
 * Isolates a single object from an uploaded studio/white/plain-background photo
 * and reframes it centered on the unified 4:3 cool-gray (#dfe3e8) catalog studio backdrop
 * with a subtle natural contact shadow.
 */
export async function normalizeImageToStudioStyle(
  sourceDataUrl: string,
  outputWidth = 640,
  outputHeight = 480
): Promise<string> {
  const img = await loadHtmlImage(sourceDataUrl);

  // Work at bounded resolution for fast flood-fill background separation
  const workMax = 420;
  const scale = Math.min(1, workMax / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!wCtx) return sourceDataUrl;

  wCtx.drawImage(img, 0, 0, w, h);
  const imgData = wCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Estimate border background color from corners and top/side edge midpoints
  const sampleCoords: Array<[number, number]> = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
    [Math.floor(w / 2), 2],
    [2, Math.floor(h / 2)],
    [w - 3, Math.floor(h / 2)],
  ];

  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let validSamples = 0;
  for (const [sx, sy] of sampleCoords) {
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    const idx = (sy * w + sx) * 4;
    if (data[idx + 3] > 20) {
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
      validSamples++;
    }
  }

  if (validSamples > 0) {
    bgR /= validSamples;
    bgG /= validSamples;
    bgB /= validSamples;
  } else {
    bgR = 255;
    bgG = 255;
    bgB = 255;
  }

  // Border-connected flood fill to identify outer background pixels cleanly
  const totalPixels = w * h;
  const visited = new Uint8Array(totalPixels);
  const isBg = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const HARD_THRESHOLD = 46;
  const SOFT_THRESHOLD = 68;

  const colorDist = (idx: number) => {
    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const enqueue = (p: number) => {
    if (visited[p]) return;
    visited[p] = 1;
    const idx = p * 4;
    const alpha = data[idx + 3];
    if (alpha < 25 || colorDist(idx) <= HARD_THRESHOLD) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x);
    enqueue((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueue(y * w);
    enqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) enqueue(p - 1);
    if (x < w - 1) enqueue(p + 1);
    if (y > 0) enqueue(p - w);
    if (y < h - 1) enqueue(p + w);
  }

  // Apply transparency to background + soft feather near edges + find bounding box
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    if (isBg[p]) {
      data[idx + 3] = 0;
    } else {
      const d = colorDist(idx);
      if (d < SOFT_THRESHOLD && data[idx + 3] > 0) {
        // Check if adjacent to background for subtle feathering
        const x = p % w;
        const y = (p - x) / w;
        const touchesBg =
          (x > 0 && isBg[p - 1]) ||
          (x < w - 1 && isBg[p + 1]) ||
          (y > 0 && isBg[p - w]) ||
          (y < h - 1 && isBg[p + w]);
        if (touchesBg && d > HARD_THRESHOLD * 0.6) {
          const factor = Math.max(0.15, Math.min(1, (d - HARD_THRESHOLD * 0.6) / (SOFT_THRESHOLD - HARD_THRESHOLD * 0.6)));
          data[idx + 3] = Math.round(data[idx + 3] * factor);
        }
      }
      if (data[idx + 3] > 28) {
        const x = p % w;
        const y = (p - x) / w;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  wCtx.putImageData(imgData, 0, 0);

  // Fallback if foreground collapsed (e.g. totally blank image)
  if (maxX <= minX || maxY <= minY || (maxX - minX) < 12 || (maxY - minY) < 12) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outputWidth;
  outCanvas.height = outputHeight;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) return sourceDataUrl;

  // Match exact seamless studio backdrop of `single_*.jpg`
  const bgGrad = oCtx.createLinearGradient(0, 0, 0, outputHeight);
  bgGrad.addColorStop(0, '#dde1e6');
  bgGrad.addColorStop(0.62, '#e3e7ec');
  bgGrad.addColorStop(1, '#d5dae0');
  oCtx.fillStyle = bgGrad;
  oCtx.fillRect(0, 0, outputWidth, outputHeight);

  // Subtle radial studio highlight behind center
  const radGrad = oCtx.createRadialGradient(
    outputWidth * 0.5,
    outputHeight * 0.48,
    outputWidth * 0.05,
    outputWidth * 0.5,
    outputHeight * 0.5,
    outputWidth * 0.55
  );
  radGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
  radGrad.addColorStop(1, 'rgba(255,255,255,0)');
  oCtx.fillStyle = radGrad;
  oCtx.fillRect(0, 0, outputWidth, outputHeight);

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const targetMaxW = outputWidth * 0.72;
  const targetMaxH = outputHeight * 0.74;
  const fitScale = Math.min(targetMaxW / cropW, targetMaxH / cropH);
  const drawW = Math.round(cropW * fitScale);
  const drawH = Math.round(cropH * fitScale);
  const drawX = Math.round((outputWidth - drawW) / 2);
  const drawY = Math.round((outputHeight - drawH) / 2 - outputHeight * 0.02);

  // Soft studio contact shadow beneath centered glassware
  const shadowY = drawY + drawH - 2;
  const shadowGrad = oCtx.createRadialGradient(
    outputWidth / 2,
    shadowY,
    drawW * 0.06,
    outputWidth / 2,
    shadowY,
    drawW * 0.46
  );
  shadowGrad.addColorStop(0, 'rgba(30, 41, 59, 0.22)');
  shadowGrad.addColorStop(0.55, 'rgba(30, 41, 59, 0.09)');
  shadowGrad.addColorStop(1, 'rgba(30, 41, 59, 0)');
  oCtx.save();
  oCtx.translate(0, shadowY * 0.65);
  oCtx.scale(1, 0.35);
  oCtx.fillStyle = shadowGrad;
  oCtx.beginPath();
  oCtx.arc(outputWidth / 2, shadowY, drawW * 0.46, 0, Math.PI * 2);
  oCtx.fill();
  oCtx.restore();

  oCtx.drawImage(workCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);

  return outCanvas.toDataURL('image/jpeg', 0.88);
}
