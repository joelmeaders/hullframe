import { build } from 'esbuild';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
const count = JSON.parse(await readFile('dist/catalog.json', 'utf8')).length;
const scenarios = {
  'One button': 'import "@joelmeaders/hullframe/components/button";',
  'One sparkline': 'import "@joelmeaders/hullframe/components/sparkline";',
  'One line chart': 'import "@joelmeaders/hullframe/components/line-chart";',
  'One dock': 'import "@joelmeaders/hullframe/components/dock";',
  'Form controls':
    'import "@joelmeaders/hullframe/components/input"; import "@joelmeaders/hullframe/components/select"; import "@joelmeaders/hullframe/components/checkbox";',
  [`All ${count} components`]: 'import "@joelmeaders/hullframe";',
  'One Ionicons icon':
    'import "@joelmeaders/hullframe/components/icon"; import {registerIcon} from "@joelmeaders/hullframe/icons"; import {rocketOutline} from "ionicons/icons"; registerIcon("rocket", rocketOutline);',
  'React button (component import)':
    'import {TButton} from "@joelmeaders/hullframe/react/button"; globalThis.exampleButton = TButton;',
  'React button (barrel import)':
    'import {TButton} from "@joelmeaders/hullframe/react"; globalThis.exampleButton = TButton;',
  'React dock (component import)':
    'import {TDock} from "@joelmeaders/hullframe/react/dock"; globalThis.exampleDock = TDock;',
  'React dock (barrel import)':
    'import {TDock} from "@joelmeaders/hullframe/react"; globalThis.exampleDock = TDock;',
};
// Guard small imports against unexpected dependencies. Report catalog growth without a fixed cap.
const importBudgets = {
  // Document adoption restores library CSS and native form behavior. The reviewed
  // 2026-09-26 imports are 8,155 B and 10,112 B; package tests enforce dependency closure.
  'One button': 9300,
  'Form controls': 10500,
  'One Ionicons icon': 12000,
  'React button (component import)': 9900,
  'React button (barrel import)': 9900,
};
console.log('Production JS including Lit. CSS themes and fonts excluded.');
console.log('React scenarios include the adapter and exclude the shared React framework runtime.');
for (const [name, contents] of Object.entries(scenarios)) {
  const result = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    external: ['react', 'react-dom'],
    write: false,
  });
  const bytes = result.outputFiles[0].contents;
  const gzipBytes = gzipSync(bytes).length;
  const budget = importBudgets[name];
  if (bytes.length === 0) throw new Error(`${name}: no output.`);
  if (budget !== undefined && gzipBytes > budget)
    throw new Error(`${name}: ${gzipBytes} B exceeds its ${budget} B gzip import budget.`);
  console.log(
    `${name}: raw ${bytes.length} B | gzip ${gzipSync(bytes).length} B | Brotli ${brotliCompressSync(bytes).length} B`,
  );
}
for (const [name, entry, symbol] of [
  ['Optional pixelation', '@joelmeaders/hullframe/image-pixelate', 'mountPixelation'],
  ['Optional ASCII', '@joelmeaders/hullframe/image-ascii', 'mountAscii'],
]) {
  const result = await build({
    stdin: {
      contents: `import { ${symbol} } from '${entry}'; globalThis.effectFactory = ${symbol};`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    write: false,
  });
  const bytes = result.outputFiles[0].contents;
  console.log(
    `${name}: raw ${bytes.length} B | gzip ${gzipSync(bytes).length} B | Brotli ${brotliCompressSync(bytes).length} B`,
  );
}
const css = await readFile('dist/themes.css');
console.log(
  `All six themes: raw ${css.length} B | gzip ${gzipSync(css).length} B | Brotli ${brotliCompressSync(css).length} B`,
);
const typography = await readFile('dist/typography.css');
const typographyGzip = gzipSync(typography).length;
if (typographyGzip > 2500)
  throw new Error(`Typography: ${typographyGzip} B exceeds its 2500 B gzip budget.`);
console.log(
  `Optional typography CSS: raw ${typography.length} B | gzip ${typographyGzip} B | Brotli ${brotliCompressSync(typography).length} B`,
);
const imageEffects = await readFile('dist/image-effects.css');
console.log(
  `Optional image effects CSS: raw ${imageEffects.length} B | gzip ${gzipSync(imageEffects).length} B | Brotli ${brotliCompressSync(imageEffects).length} B`,
);
