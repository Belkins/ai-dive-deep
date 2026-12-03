// Client-side export helpers for editorial SVG figures in ScreenshotPlaceholder.astro:
// 1. Rasterizes any chapter SVG onto a crisp 1600x900 dark canvas with a subtle site watermark
//    and triggers a PNG download.
// 2. Copies a canonical anchor permalink (#fig-<id>) to the clipboard.

export const EXPORT_WIDTH = 1600;
export const EXPORT_HEIGHT = 900;
export const WATERMARK_TEXT = 'dive.vladyslavpodoliako.com';
export const CANVAS_BG = '#0E0F11';

const installedDocs = new WeakSet<Document>();

export function buildFigurePermalink(origin: string, pathname: string, id: string): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanId = id.replace(/^fig-/, '');
  return `${cleanOrigin}${pathname}#fig-${encodeURIComponent(cleanId)}`;
}

export function sanitizePngFilename(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return `${cleaned || 'playbook-figure'}.png`;
}

async function svgUrlToPngBlob(svgUrl: string): Promise<Blob> {
  const res = await fetch(svgUrl, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const svgText = await res.text();
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.decoding = 'async';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode SVG'));
      el.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = EXPORT_WIDTH;
    canvas.height = EXPORT_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

    const srcW = img.naturalWidth || EXPORT_WIDTH;
    const srcH = img.naturalHeight || EXPORT_HEIGHT;
    const scale = Math.min(EXPORT_WIDTH / srcW, EXPORT_HEIGHT / srcH);
    const drawW = Math.round(srcW * scale);
    const drawH = Math.round(srcH * scale);
    const dx = Math.round((EXPORT_WIDTH - drawW) / 2);
    const dy = Math.round((EXPORT_HEIGHT - drawH) / 2);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Subtle bottom-right attribution watermark
    ctx.save();
    ctx.font = '500 16px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    const padX = 24;
    const padY = 18;
    const textW = ctx.measureText(WATERMARK_TEXT).width;
    ctx.fillStyle = 'rgba(14, 15, 17, 0.72)';
    ctx.fillRect(EXPORT_WIDTH - padX - textW - 14, EXPORT_HEIGHT - padY - 24, textW + 20, 28);
    ctx.fillStyle = 'rgba(250, 250, 247, 0.72)';
    ctx.fillText(WATERMARK_TEXT, EXPORT_WIDTH - padX - 4, EXPORT_HEIGHT - padY - 2);
    ctx.restore();

    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) throw new Error('PNG encoding failed');
    return pngBlob;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

function flashButtonLabel(button: HTMLButtonElement, tempLabel: string): void {
  const original = button.dataset.origLabel || button.textContent || '';
  if (!button.dataset.origLabel) button.dataset.origLabel = original;
  button.textContent = tempLabel;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1800);
}

export function installFigureExport(doc: Document): void {
  if (installedDocs.has(doc)) return;
  installedDocs.add(doc);

  doc.addEventListener('click', async (event) => {
    const target = event.target as Element | null;
    if (!target) return;

    const dlBtn = target.closest('button[data-shot-download-png]') as HTMLButtonElement | null;
    if (dlBtn) {
      const src = dlBtn.dataset.shotSrc;
      const id = dlBtn.dataset.shotId || 'playbook-figure';
      if (!src || dlBtn.disabled) return;
      dlBtn.disabled = true;
      try {
        const pngBlob = await svgUrlToPngBlob(src);
        const dlUrl = URL.createObjectURL(pngBlob);
        const a = doc.createElement('a');
        a.href = dlUrl;
        a.download = sanitizePngFilename(id);
        doc.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
        flashButtonLabel(dlBtn, 'Saved PNG');
      } catch {
        flashButtonLabel(dlBtn, 'Export failed');
      } finally {
        dlBtn.disabled = false;
      }
      return;
    }

    const copyBtn = target.closest('button[data-shot-copy-link]') as HTMLButtonElement | null;
    if (copyBtn) {
      const id = copyBtn.dataset.shotId;
      if (!id) return;
      const href = buildFigurePermalink(window.location.origin, window.location.pathname, id);
      try {
        await navigator.clipboard.writeText(href);
        flashButtonLabel(copyBtn, 'Copied link');
      } catch {
        const input = doc.createElement('input');
        input.value = href;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        doc.body.appendChild(input);
        input.select();
        try {
          doc.execCommand('copy');
          flashButtonLabel(copyBtn, 'Copied link');
        } catch {
          flashButtonLabel(copyBtn, 'Copy failed');
        } finally {
          input.remove();
        }
      }
    }
  });
}
