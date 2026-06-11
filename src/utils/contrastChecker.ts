import type { ContrastResult, ColorToken, ThemeTokens, SemanticTokens } from '../types';
import { hexToRgb, getLuminance, getContrastRatio, adjustColorLightness } from './colorUtils';

export function checkContrast(foregroundHex: string, backgroundHex: string): ContrastResult {
  const [fr, fg, fb] = hexToRgb(foregroundHex);
  const [br, bg, bb] = hexToRgb(backgroundHex);

  const l1 = getLuminance(fr, fg, fb);
  const l2 = getLuminance(br, bg, bb);

  const ratio = getContrastRatio(l1, l2);

  const aa = ratio >= 4.5;
  const aaa = ratio >= 7;
  const aaLarge = ratio >= 3;
  const aaaLarge = ratio >= 4.5;

  let level: 'pass' | 'fail' | 'warning' = 'fail';
  if (aaa) {
    level = 'pass';
  } else if (aa) {
    level = 'warning';
  }

  let suggestion: string | undefined;

  if (!aa) {
    const isDarkBg = l2 < 0.5;
    const adjustment = isDarkBg ? 10 : -10;
    const adjustedFg = adjustColorLightness(foregroundHex, adjustment);
    const newRatio = checkContrast(adjustedFg, backgroundHex).ratio;

    if (newRatio >= 4.5) {
      suggestion = `建议将前景色调整为 ${adjustedFg}（明度${isDarkBg ? '提高' : '降低'}10），对比度可提升至 ${newRatio.toFixed(2)}:1`;
    } else {
      suggestion = `当前对比度 ${ratio.toFixed(2)}:1 低于 WCAG AA 标准 (4.5:1)，建议增大色彩明度差异`;
    }
  }

  return {
    foreground: foregroundHex,
    background: backgroundHex,
    ratio,
    aa,
    aaa,
    aaLarge,
    aaaLarge,
    level,
    suggestion,
  };
}

export interface ThemeContrastReport {
  textOnBackground: ContrastResult;
  textOnSurface: ContrastResult;
  textSecondaryOnBackground: ContrastResult;
  textSecondaryOnSurface: ContrastResult;
  primaryButton: ContrastResult;
  secondaryButton: ContrastResult;
  accentButton: ContrastResult;
  successText: ContrastResult;
  warningText: ContrastResult;
  errorText: ContrastResult;
  overallScore: number;
  issues: string[];
}

export function checkThemeContrast(theme: ThemeTokens): ThemeContrastReport {
  const { semantic, colors } = theme;

  const results: ThemeContrastReport = {
    textOnBackground: checkContrast(semantic.text, semantic.background),
    textOnSurface: checkContrast(semantic.text, semantic.surface),
    textSecondaryOnBackground: checkContrast(semantic.textSecondary, semantic.background),
    textSecondaryOnSurface: checkContrast(semantic.textSecondary, semantic.surface),
    primaryButton: checkContrast('#ffffff', colors.primary.scale['600']),
    secondaryButton: checkContrast(colors.secondary.scale['600'], semantic.surface),
    accentButton: checkContrast('#ffffff', colors.accent.scale['500']),
    successText: checkContrast(semantic.success, semantic.background),
    warningText: checkContrast(semantic.warning, semantic.background),
    errorText: checkContrast(semantic.error, semantic.background),
    overallScore: 0,
    issues: [],
  };

  const checks = Object.values(results).filter(
    (v): v is ContrastResult => typeof v === 'object' && v !== null && 'ratio' in v
  );

  let totalScore = 0;
  const issues: string[] = [];

  checks.forEach((check) => {
    if (check.aaa) {
      totalScore += 100;
    } else if (check.aa) {
      totalScore += 75;
    } else if (check.aaLarge) {
      totalScore += 50;
      issues.push(`对比度 ${check.ratio.toFixed(2)}:1 仅满足大号文本要求`);
    } else {
      totalScore += 25;
      issues.push(`对比度 ${check.ratio.toFixed(2)}:1 不满足 WCAG AA 标准`);
    }
  });

  results.overallScore = Math.round(totalScore / checks.length);
  results.issues = [...new Set(issues)];

  return results;
}

export function getContrastLevel(ratio: number): { level: string; color: string } {
  if (ratio >= 7) return { level: 'AAA', color: '#10b981' };
  if (ratio >= 4.5) return { level: 'AA', color: '#3b82f6' };
  if (ratio >= 3) return { level: 'AA Large', color: '#f59e0b' };
  return { level: 'Fail', color: '#ef4444' };
}

export function suggestAccessiblePair(
  foregroundOptions: string[],
  backgroundOptions: string[]
): { foreground: string; background: string; ratio: number } | null {
  let bestPair: { foreground: string; background: string; ratio: number } | null = null;

  for (const fg of foregroundOptions) {
    for (const bg of backgroundOptions) {
      const result = checkContrast(fg, bg);
      if (result.aa && (!bestPair || result.ratio > bestPair.ratio)) {
        bestPair = {
          foreground: fg,
          background: bg,
          ratio: result.ratio,
        };
      }
    }
  }

  return bestPair;
}

export function generateContrastScale(
  baseColor: string,
  background: string,
  targetRatio: number = 4.5
): string {
  let currentColor = baseColor;
  let iterations = 0;
  const maxIterations = 20;

  while (iterations < maxIterations) {
    const result = checkContrast(currentColor, background);
    if (result.ratio >= targetRatio) {
      return currentColor;
    }

    const [fr, fg, fb] = hexToRgb(currentColor);
    const [br, bg, bb] = hexToRgb(background);

    const fgLum = getLuminance(fr, fg, fb);
    const bgLum = getLuminance(br, bg, bb);

    const adjustment = fgLum < bgLum ? -5 : 5;
    currentColor = adjustColorLightness(currentColor, adjustment);

    iterations++;
  }

  return currentColor;
}

export function getSemanticContrastChecks(
  semantic: SemanticTokens
): Array<{ name: string; foreground: string; background: string }> {
  return [
    { name: '正文 / 背景', foreground: semantic.text, background: semantic.background },
    { name: '正文 / 表面', foreground: semantic.text, background: semantic.surface },
    { name: '次要文本 / 背景', foreground: semantic.textSecondary, background: semantic.background },
    { name: '次要文本 / 表面', foreground: semantic.textSecondary, background: semantic.surface },
    { name: '弱化文本 / 背景', foreground: semantic.textMuted, background: semantic.background },
    { name: '成功文本 / 背景', foreground: semantic.success, background: semantic.background },
    { name: '警告文本 / 背景', foreground: semantic.warning, background: semantic.background },
    { name: '错误文本 / 背景', foreground: semantic.error, background: semantic.background },
    { name: '信息文本 / 背景', foreground: semantic.info, background: semantic.background },
  ];
}

export function getButtonContrastChecks(
  tokens: ThemeTokens
): Array<{ name: string; foreground: string; background: string }> {
  const { colors, semantic } = tokens;

  return [
    { name: '主按钮', foreground: '#ffffff', background: colors.primary.scale['600'] },
    { name: '次按钮', foreground: colors.secondary.scale['700'], background: semantic.surface },
    { name: '强调按钮', foreground: '#ffffff', background: colors.accent.scale['500'] },
    { name: '成功按钮', foreground: semantic.successForeground, background: semantic.success },
    { name: '警告按钮', foreground: semantic.warningForeground, background: semantic.warning },
    { name: '危险按钮', foreground: semantic.errorForeground, background: semantic.error },
  ];
}
