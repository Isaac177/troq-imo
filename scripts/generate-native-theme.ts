import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');
const tokensPath = resolve(root, 'packages/theme/src/tokens.css');
const nativeCssPath = resolve(root, 'packages/theme/src/native.css');
const nativeTokensPath = resolve(root, 'packages/ui-native/src/theme/nativeTokens.ts');

const colorValue = /^(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/;

const readBlock = (css: string, selector: string): Map<string, string> => {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`Block ${selector} not found in tokens.css`);
  const end = css.indexOf('}', start);
  const entries = new Map<string, string>();
  for (const line of css.slice(start, end).split('\n')) {
    const match = /^\s*--([a-z0-9-]+):\s*(.+?);\s*$/.exec(line);
    if (match?.[1] && match[2]) entries.set(match[1], match[2]);
  }
  return entries;
};

const colorsOf = (block: Map<string, string>): Map<string, string> => {
  const colors = new Map<string, string>();
  for (const [name, value] of block) {
    const match = colorValue.exec(value);
    if (match) colors.set(name, `hsl(${match[1]} ${match[2]}% ${match[3]}%)`);
  }
  return colors;
};

const camel = (name: string) => name.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());

const css = readFileSync(tokensPath, 'utf8');
const light = colorsOf(readBlock(css, ':root'));
const dark = new Map([...light, ...colorsOf(readBlock(css, 'html.dark'))]);

const variableLines = (colors: Map<string, string>, indent: string) =>
  [...colors].map(([name, value]) => `${indent}--${name}: ${value};`).join('\n');

const themeLines = [...light.keys()].map((name) => `  --color-${name}: var(--${name});`).join('\n');

const nativeCss = `@theme inline {
${themeLines}

  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-card: 14px;
  --radius-chip: 6px;
}

@theme {
  --text-micro: 10px;
  --text-micro--line-height: 1.4;
  --text-label: 11px;
  --text-label--line-height: 1.45;
  --text-body: 12px;
  --text-body--line-height: 1.5;
  --text-title: 15px;
  --text-title--line-height: 1.47;
}

:root {
${variableLines(light, '  ')}
}

@media (prefers-color-scheme: dark) {
  :root {
${variableLines(dark, '    ')}
  }
}
`;

const tokenObject = (colors: Map<string, string>) =>
  [...colors].map(([name, value]) => `    ${camel(name)}: '${value}',`).join('\n');

const nativeTokens = `export const nativeTokens = {
  light: {
${tokenObject(light)}
  },
  dark: {
${tokenObject(dark)}
  },
} as const;

export type NativeTokenName = keyof typeof nativeTokens.light;
`;

writeFileSync(nativeCssPath, nativeCss);
writeFileSync(nativeTokensPath, nativeTokens);
console.log(`native.css and nativeTokens.ts written with ${light.size} tokens`);
