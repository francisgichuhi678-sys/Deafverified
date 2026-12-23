import QRCode from 'qrcode';
import type { SharedCounter } from '@/lib/share';

export const SITE = 'deafverified.tech';
export const SCAN_EN = 'Scan to communicate in KSL & Text';
export const SCAN_SW = 'Skani ili kuwasiliana kwa KSL na maandishi';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the A5 standee (148 × 210 mm at 200 dpi) to a PNG data URL. */
export async function renderStandeePng(counter: SharedCounter, qrDataUrl: string): Promise<string> {
  await document.fonts.ready;
  const W = 1166;
  const H = 1654;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0F2238';
  ctx.fillRect(0, H - 120, W, 120);

  const logo = await loadImage('/deaf-verified-logo.svg');
  const logoW = 620;
  const logoH = (logo.height / logo.width) * logoW || 150;
  ctx.drawImage(logo, (W - logoW) / 2, 90, logoW, logoH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F2238';
  ctx.font = '800 76px "Plus Jakarta Sans", Inter, sans-serif';
  let y = 90 + logoH + 120;
  for (const line of wrapLines(ctx, counter.n, W - 160).slice(0, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 86;
  }
  if (counter.a) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 40px Inter, sans-serif';
    ctx.fillText(counter.a, W / 2, y);
  }

  const qr = await loadImage(qrDataUrl);
  const qrSize = 640;
  // Centre the QR block in the space left between the name and the footer band.
  const blockH = qrSize + 160;
  const top = y + 40;
  const qrY = Math.round(top + Math.max(0, (H - 120 - top - blockH) / 2));
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect((W - qrSize) / 2 - 6, qrY - 6, qrSize + 12, qrSize + 12);
  ctx.drawImage(qr, (W - qrSize) / 2, qrY, qrSize, qrSize);

  ctx.fillStyle = '#0F2238';
  ctx.font = '800 50px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(SCAN_EN, W / 2, qrY + qrSize + 90);
  ctx.fillStyle = '#7A5200';
  ctx.font = '700 38px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(SCAN_SW, W / 2, qrY + qrSize + 145);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px Inter, sans-serif';
  ctx.fillText(SITE, W / 2, H - 46);
  return canvas.toDataURL('image/png');
}

export function fileSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'counter';
}

/** QR code image for a counter link, in DV navy. */
export function qrDataUrl(url: string, width = 720): Promise<string> {
  return QRCode.toDataURL(url, { width, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0F2238', light: '#FFFFFF' } });
}

/** Draws the standee and starts the PNG download. */
export async function downloadStandee(counter: SharedCounter, url: string): Promise<void> {
  const png = await renderStandeePng(counter, await qrDataUrl(url));
  const a = document.createElement('a');
  a.href = png;
  a.download = `deaf-verified-standee-${fileSlug(counter.n)}.png`;
  a.click();
}
