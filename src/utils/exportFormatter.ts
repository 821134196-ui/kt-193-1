import type { ThemeTokens, ColorRole, ExportOptions, ColorScale } from '../types';
import { COLOR_SCALES } from '../types';

export function formatCSSVariables(
  theme: ThemeTokens,
  options: Pick<ExportOptions, 'prefix' | 'indentSize' | 'includeSemantic'>
): string {
  const { prefix, indentSize, includeSemantic } = options;
  const indent = ' '.repeat(indentSize);
  const lines: string[] = [];

  lines.push(':root {');

  for (const [role, token] of Object.entries(theme.colors)) {
    lines.push(`${indent}/* ${token.displayName} */`);
    for (const level of COLOR_SCALES) {
      const varName = `--${prefix}${role}-${level}`;
      const value = token.scale[level];
      lines.push(`${indent}${varName}: ${value};`);
    }
    lines.push('');
  }

  if (includeSemantic) {
    lines.push(`${indent}/* Semantic Colors */`);
    for (const [key, value] of Object.entries(theme.semantic)) {
      const varName = `--${prefix}${camelToKebab(key)}`;
      lines.push(`${indent}${varName}: ${value};`);
    }
  }

  lines.push('}');

  return lines.join('\n');
}

export function formatSCSSVariables(
  theme: ThemeTokens,
  options: Pick<ExportOptions, 'prefix' | 'indentSize' | 'includeSemantic'>
): string {
  const { prefix, indentSize, includeSemantic } = options;
  const lines: string[] = [];

  for (const [role, token] of Object.entries(theme.colors)) {
    lines.push(`// ${token.displayName}`);
    for (const level of COLOR_SCALES) {
      const varName = `$${prefix}${role}-${level}`;
      const value = token.scale[level];
      lines.push(`${varName}: ${value};`);
    }
    lines.push('');
  }

  if (includeSemantic) {
    lines.push('// Semantic Colors');
    for (const [key, value] of Object.entries(theme.semantic)) {
      const varName = `$${prefix}${camelToKebab(key)}`;
      lines.push(`${varName}: ${value};`);
    }
  }

  return lines.join('\n');
}

export function formatTailwindConfig(
  theme: ThemeTokens,
  options: Pick<ExportOptions, 'includeSemantic'>
): string {
  const { includeSemantic } = options;
  const config: Record<string, unknown> = {
    theme: {
      extend: {
        colors: {},
      },
    },
  };

  const colors: Record<string, Record<string, string>> = {};

  for (const [role, token] of Object.entries(theme.colors)) {
    colors[token.name] = {};
    for (const level of COLOR_SCALES) {
      colors[token.name][level] = token.scale[level];
    }
  }

  if (includeSemantic) {
    for (const [key, value] of Object.entries(theme.semantic)) {
      const path = key.split(/(?=[A-Z])/).map(s => s.toLowerCase()).join('-');
      setNested(colors, path, value);
    }
  }

  (config.theme as Record<string, unknown>).extend = { colors };

  return `/** @type {import('tailwindcss').Config} */
module.exports = ${JSON.stringify(config, null, 2)};
`;
}

interface FigmaTokensResult {
  $schema: string;
  tokenSetOrder: string[];
  values: {
    global: Record<string, unknown>;
    semantic: Record<string, unknown>;
  };
}

export function formatFigmaTokens(theme: ThemeTokens): string {
  const result: FigmaTokensResult = {
    $schema: 'https://schema.figma.com/tokens/1.0.0/tokens.schema.json',
    tokenSetOrder: ['global', 'semantic'],
    values: {
      global: {
        color: {},
      },
      semantic: {
        color: {},
      },
    },
  };

  const globalColors = result.values.global;
  const semanticColors = result.values.semantic;

  for (const [role, token] of Object.entries(theme.colors)) {
    globalColors[token.name] = {};
    for (const level of COLOR_SCALES) {
      (globalColors[token.name] as Record<string, unknown>)[level] = {
        $type: 'color',
        $value: token.scale[level],
      };
    }
  }

  for (const [key, value] of Object.entries(theme.semantic)) {
    const path = key.split(/(?=[A-Z])/).map(s => s.toLowerCase()).join('.');
    setNested(semanticColors, path, {
      $type: 'color',
      $value: value,
    });
  }

  return JSON.stringify(result, null, 2);
}

interface DesignTokensResult {
  version: string;
  name: string;
  description: string;
  tokens: {
    color: Record<string, unknown>;
  };
}

export function formatDesignTokens(theme: ThemeTokens): string {
  const result: DesignTokensResult = {
    version: '1.0.0',
    name: theme.name,
    description: theme.description || '',
    tokens: {
      color: {},
    },
  };

  const colorTokens = result.tokens.color;

  for (const [role, token] of Object.entries(theme.colors)) {
    colorTokens[token.name] = {
      description: token.displayName,
      type: 'color',
      value: {},
    };

    const tokenValue = (colorTokens[token.name] as Record<string, unknown>).value as Record<string, string>;
    for (const level of COLOR_SCALES) {
      tokenValue[level] = token.scale[level];
    }
  }

  colorTokens.semantic = {
    description: 'Semantic color tokens',
    type: 'color',
    value: {},
  };

  const semanticValue = (colorTokens.semantic as Record<string, unknown>).value as Record<string, string>;
  for (const [key, value] of Object.entries(theme.semantic)) {
    semanticValue[camelToKebab(key)] = value;
  }

  return JSON.stringify(result, null, 2);
}

function camelToKebab(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

function setNested(obj: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }

  current[keys[keys.length - 1]] = value;
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard.writeText(text)
    .then(() => true)
    .catch(() => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textarea);
        return true;
      } catch {
        document.body.removeChild(textarea);
        return false;
      }
    });
}

export function getExportFilename(theme: ThemeTokens, format: string): string {
  const safeName = theme.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
  const extensions: Record<string, string> = {
    css: 'css',
    scss: 'scss',
    tailwind: 'js',
    figma: 'json',
    'design-tokens': 'json',
  };
  return `${safeName}-tokens.${extensions[format] || 'txt'}`;
}

export function getMimeType(format: string): string {
  const types: Record<string, string> = {
    css: 'text/css',
    scss: 'text/x-scss',
    tailwind: 'text/javascript',
    figma: 'application/json',
    'design-tokens': 'application/json',
  };
  return types[format] || 'text/plain';
}

export function formatExport(
  theme: ThemeTokens,
  options: ExportOptions
): string {
  const { format, includeSemantic, prefix, indentSize } = options;

  const commonOptions = { prefix, indentSize, includeSemantic };

  switch (format) {
    case 'css':
      return formatCSSVariables(theme, commonOptions);
    case 'scss':
      return formatSCSSVariables(theme, commonOptions);
    case 'tailwind':
      return formatTailwindConfig(theme, { includeSemantic });
    case 'figma':
      return formatFigmaTokens(theme);
    case 'design-tokens':
      return formatDesignTokens(theme);
    default:
      return formatCSSVariables(theme, commonOptions);
  }
}
