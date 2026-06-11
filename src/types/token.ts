import type { ExtractedColor, ColorClassification } from './color';

export type ColorScale = '50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
export type ColorRole = 'primary' | 'secondary' | 'accent' | 'neutral';
export type ThemeMode = 'light' | 'dark';

export const COLOR_SCALES: ColorScale[] = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];

export interface ColorToken {
  role: ColorRole;
  name: string;
  displayName: string;
  scale: Record<ColorScale, string>;
  baseColor: ExtractedColor;
}

export interface SemanticTokens {
  background: string;
  surface: string;
  surfaceHover: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderHover: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  error: string;
  errorForeground: string;
  info: string;
  infoForeground: string;
}

export interface ThemeTokens {
  id: string;
  name: string;
  description?: string;
  colors: Record<ColorRole, ColorToken>;
  semantic: SemanticTokens;
  classification: ColorClassification;
  mode: ThemeMode;
  createdAt: number;
  updatedAt: number;
}

export interface TokenSuggestion {
  name: string;
  displayName: string;
  description: string;
}

export const SEMANTIC_SUGGESTIONS: TokenSuggestion[] = [
  { name: 'brand', displayName: '品牌色', description: '用于品牌标识、主要操作按钮' },
  { name: 'success', displayName: '成功色', description: '用于成功状态、完成提示' },
  { name: 'warning', displayName: '警告色', description: '用于警告提示、需要注意的操作' },
  { name: 'danger', displayName: '危险色', description: '用于错误状态、危险操作' },
  { name: 'info', displayName: '信息色', description: '用于信息提示、中性操作' },
  { name: 'neutral', displayName: '中性色', description: '用于背景、边框、文本' },
];
