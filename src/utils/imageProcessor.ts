import type { RGB } from '../types';

export interface ProcessedImage {
  dataUrl: string;
  width: number;
  height: number;
  pixels: RGB[];
}

export async function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

export async function processImage(
  dataUrl: string,
  maxSize: number = 400,
  sampleStep: number = 4
): Promise<ProcessedImage> {
  const img = await loadImage(dataUrl);

  const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot get canvas context');

  ctx.drawImage(img, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels: RGB[] = [];

  for (let i = 0; i < imageData.data.length; i += 4 * sampleStep) {
    const r = imageData.data[i];
    const g = imageData.data[i + 1];
    const b = imageData.data[i + 2];
    const a = imageData.data[i + 3];

    if (a > 128) {
      pixels.push([r, g, b]);
    }
  }

  return {
    dataUrl,
    width,
    height,
    pixels,
  };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function captureUrl(url: string): Promise<string | null> {
  try {
    const html2canvas = (await import('html2canvas')).default;

    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;

    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error('Failed to fetch URL');

    const html = await response.text();

    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '1280px';
    container.style.height = '800px';
    container.style.overflow = 'hidden';
    container.style.background = 'white';

    const iframe = document.createElement('iframe');
    iframe.style.width = '1280px';
    iframe.style.height = '800px';
    iframe.style.border = 'none';
    iframe.sandbox.add('allow-same-origin');

    container.appendChild(iframe);
    document.body.appendChild(container);

    const doc = iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    const canvas = await html2canvas(iframe.contentDocument?.body || document.body, {
      width: 1280,
      height: 800,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      scale: 1,
    });

    document.body.removeChild(container);

    return canvas.toDataURL('image/png');
  } catch (error) {
    console.warn('URL capture failed, using fallback:', error);
    return generateFallbackScreenshot(url);
  }
}

function generateFallbackScreenshot(url: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  const gradient = ctx.createLinearGradient(0, 0, 1280, 800);
  gradient.addColorStop(0, '#1e293b');
  gradient.addColorStop(0.5, '#334155');
  gradient.addColorStop(1, '#0f172a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * 1280;
    const y = Math.random() * 800;
    const size = Math.random() * 100 + 50;
    ctx.fillRect(x, y, size, size * 0.6);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('📸 URL 截图预览', 640, 350);

  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(url, 640, 420);

  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('由于跨域限制，已生成示例预览图', 640, 480);
  ctx.fillText('您可以上传图片或粘贴截图来获取更准确的取色', 640, 520);

  return canvas.toDataURL('image/png');
}

export async function getClipboardImage(): Promise<string | null> {
  try {
    const items = await navigator.clipboard.read();

    for (const item of items) {
      for (const type of item.types) {
        if (type.startsWith('image/')) {
          const blob = await item.getType(type);
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }
      }
    }

    return null;
  } catch (error) {
    console.warn('Clipboard read failed:', error);
    return null;
  }
}
