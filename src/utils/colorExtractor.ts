import type { ExtractedColor, ColorClassification, ColorHarmony, RGB } from '../types';
import {
  rgbToHex,
  rgbToHsl,
  rgbToLab,
  getLuminance,
  getSaturation,
  getColorTemperature,
  generateId,
} from './colorUtils';

interface Cluster {
  center: RGB;
  pixels: RGB[];
}

function kMeans(pixels: RGB[], k: number, maxIterations: number = 20): Cluster[] {
  if (pixels.length === 0) return [];

  const clusters: Cluster[] = [];
  const step = Math.floor(pixels.length / k);

  for (let i = 0; i < k; i++) {
    const pixel = pixels[i * step] || pixels[0];
    clusters.push({
      center: [...pixel],
      pixels: [],
    });
  }

  for (let iter = 0; iter < maxIterations; iter++) {
    clusters.forEach(c => c.pixels = []);

    for (const pixel of pixels) {
      let minDist = Infinity;
      let bestCluster = 0;

      for (let i = 0; i < clusters.length; i++) {
        const dist = getColorDistance(pixel, clusters[i].center);
        if (dist < minDist) {
          minDist = dist;
          bestCluster = i;
        }
      }

      clusters[bestCluster].pixels.push(pixel);
    }

    let converged = true;
    for (const cluster of clusters) {
      if (cluster.pixels.length === 0) continue;

      const newCenter: RGB = [0, 0, 0];
      for (const pixel of cluster.pixels) {
        newCenter[0] += pixel[0];
        newCenter[1] += pixel[1];
        newCenter[2] += pixel[2];
      }
      newCenter[0] = Math.round(newCenter[0] / cluster.pixels.length);
      newCenter[1] = Math.round(newCenter[1] / cluster.pixels.length);
      newCenter[2] = Math.round(newCenter[2] / cluster.pixels.length);

      if (getColorDistance(newCenter, cluster.center) > 1) {
        converged = false;
        cluster.center = newCenter;
      }
    }

    if (converged) break;
  }

  return clusters.filter(c => c.pixels.length > 0);
}

function getColorDistance(c1: RGB, c2: RGB): number {
  const [r1, g1, b1] = c1;
  const [r2, g2, b2] = c2;
  const rmean = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;

  return Math.sqrt(
    (2 + rmean / 256) * dr * dr +
    4 * dg * dg +
    (2 + (255 - rmean) / 256) * db * db
  );
}

function pixelsToExtractedColor(cluster: Cluster, totalPixels: number): ExtractedColor {
  const [r, g, b] = cluster.center;
  const hex = rgbToHex(r, g, b);
  const hsl = rgbToHsl(r, g, b);
  const lab = rgbToLab(r, g, b);
  const luminance = getLuminance(r, g, b);
  const saturation = getSaturation(r, g, b);
  const temperature = getColorTemperature(hsl[0], hsl[1]);

  return {
    id: generateId(),
    hex,
    rgb: [r, g, b],
    hsl,
    lab,
    weight: cluster.pixels.length / totalPixels,
    luminance,
    saturation,
    temperature,
  };
}

export interface ExtractionOptions {
  colorCount: number;
  includeNeutrals: boolean;
}

export async function extractColors(
  pixels: RGB[],
  options: ExtractionOptions = { colorCount: 10, includeNeutrals: true }
): Promise<ExtractedColor[]> {
  const k = Math.min(options.colorCount, pixels.length);
  const clusters = kMeans(pixels, k);

  const colors = clusters
    .map(cluster => pixelsToExtractedColor(cluster, pixels.length))
    .sort((a, b) => b.weight - a.weight);

  return colors;
}

export function classifyColors(colors: ExtractedColor[]): ColorClassification {
  if (colors.length === 0) {
    throw new Error('No colors to classify');
  }

  const sortedByWeight = [...colors].sort((a, b) => b.weight - a.weight);

  const primary = sortedByWeight[0];
  const secondary = sortedByWeight[1] || sortedByWeight[0];

  const saturatedColors = colors
    .filter(c => c.saturation > 0.3)
    .sort((a, b) => b.saturation - a.saturation);

  let accent = saturatedColors[0];
  if (accent && primary) {
    const hueDiff = Math.abs(accent.hsl[0] - primary.hsl[0]);
    if (hueDiff < 30 || hueDiff > 330) {
      accent = saturatedColors.find(c => {
        const diff = Math.abs(c.hsl[0] - primary.hsl[0]);
        return diff >= 30 && diff <= 330;
      }) || accent;
    }
  }
  accent = accent || secondary;

  const neutrals = colors
    .filter(c => c.saturation < 0.15)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 5);

  if (neutrals.length === 0) {
    const grayBase: RGB = [128, 128, 128];
    neutrals.push(
      pixelsToExtractedColor({ center: [250, 250, 250], pixels: [] }, 1),
      pixelsToExtractedColor({ center: [200, 200, 200], pixels: [] }, 1),
      pixelsToExtractedColor({ center: grayBase, pixels: [] }, 1),
      pixelsToExtractedColor({ center: [80, 80, 80], pixels: [] }, 1),
      pixelsToExtractedColor({ center: [30, 30, 30], pixels: [] }, 1)
    );
  }

  const harmony = detectColorHarmony(colors);

  return {
    primary,
    secondary,
    accent,
    neutrals,
    palette: colors,
    harmony,
  };
}

function detectColorHarmony(colors: ExtractedColor[]): ColorHarmony {
  if (colors.length < 2) return 'monochromatic';

  const hues = colors.map(c => c.hsl[0]);
  const primaryHue = hues[0];

  const hueDiffs = hues.slice(1).map(h => {
    let diff = Math.abs(h - primaryHue);
    return diff > 180 ? 360 - diff : diff;
  });

  const avgDiff = hueDiffs.reduce((a, b) => a + b, 0) / hueDiffs.length;

  const hasComplementary = hueDiffs.some(d => Math.abs(d - 180) < 20);
  const hasAnalogous = hueDiffs.every(d => d < 40);
  const hasTriadic = hueDiffs.some(d => Math.abs(d - 120) < 20) && hueDiffs.some(d => Math.abs(d - 240) < 20);
  const hasSplitComplementary = hueDiffs.some(d => Math.abs(d - 150) < 20) || hueDiffs.some(d => Math.abs(d - 210) < 20);
  const hasTetradic = hueDiffs.length >= 3 && hueDiffs.some(d => Math.abs(d - 90) < 15);

  const allSameHue = hues.every(h => Math.abs(h - primaryHue) < 10);
  const allSimilarSat = colors.every(c => Math.abs(c.saturation - colors[0].saturation) < 0.2);

  if (allSameHue && allSimilarSat) return 'monochromatic';
  if (hasTriadic) return 'triadic';
  if (hasTetradic) return 'tetradic';
  if (hasSplitComplementary) return 'split-complementary';
  if (hasComplementary) return 'complementary';
  if (hasAnalogous) return 'analogous';

  if (avgDiff < 60) return 'analogous';
  if (avgDiff > 120) return 'complementary';

  return 'monochromatic';
}

export function getHarmonyLabel(harmony: ColorHarmony): string {
  const labels: Record<ColorHarmony, string> = {
    complementary: '互补色',
    analogous: '邻近色',
    triadic: '三角色',
    'split-complementary': '分裂互补',
    tetradic: '四角色',
    monochromatic: '单色系',
  };
  return labels[harmony];
}

export function getHarmonyDescription(harmony: ColorHarmony): string {
  const descriptions: Record<ColorHarmony, string> = {
    complementary: '色相环上 180° 对立的两种颜色，对比强烈，视觉冲击力强',
    analogous: '色相环上相邻的颜色，和谐自然，过渡柔和',
    triadic: '色相环上等距的三种颜色，平衡且富有活力',
    'split-complementary': '一种颜色与其补色两侧的颜色组合，对比柔和',
    tetradic: '两对互补色组成的四色组合，色彩丰富',
    monochromatic: '单一色相的不同明度和饱和度变化，简洁统一',
  };
  return descriptions[harmony];
}
