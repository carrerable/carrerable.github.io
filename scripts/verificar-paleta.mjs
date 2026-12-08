// Uso: node scripts/verificar-paleta.mjs [ruta/a/paleta-azul.css]
// Mide el contraste WCAG de cada par de la paleta. Sale con código 1 si algún par no llega a su mínimo.
import { readFileSync } from 'node:fs';

const ruta = process.argv[2] ?? new URL('../src/styles/paleta-azul.css', import.meta.url);
const css = readFileSync(ruta, 'utf8');
const v = {};
for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) v[m[1]] = m[2];

const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const razon = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// [texto o elemento, fondo, mínimo, descripción]
const PARES = [
  ['c-paper', 'c-ink', 4.5, 'texto sobre oscuro'],
  ['c-paper', 'c-ink-2', 4.5, 'texto en tarjeta oscura'],
  ['c-mut-dark', 'c-ink', 4.5, 'texto secundario sobre oscuro'],
  ['c-mut-dark', 'c-ink-2', 4.5, 'texto secundario en tarjeta oscura'],
  ['c-accent', 'c-ink', 4.5, 'cian como texto sobre oscuro'],
  ['c-accent', 'c-ink-2', 4.5, 'cian como texto en tarjeta oscura'],
  ['c-accent-lit', 'c-ink', 4.5, 'hover y foco sobre oscuro'],
  ['c-ink', 'c-accent', 4.5, 'texto sobre botón y bloque cian'],
  ['c-ink', 'c-accent-lit', 4.5, 'texto sobre hover cian'],
  ['c-on-accent-mut', 'c-accent', 4.5, 'texto secundario sobre bloque cian'],
  ['c-border-dark', 'c-ink', 3, 'borde de control sobre oscuro'],
  ['c-border-dark', 'c-ink-2', 3, 'borde de control en tarjeta oscura'],
  ['c-blue', 'c-ink', 4.5, 'azul como texto sobre oscuro'],
  ['c-blue', 'c-ink-2', 3, 'marcador azul en tarjeta oscura'],
  ['c-ink', 'c-blue', 4.5, 'texto sobre chip azul'],
  ['c-ink', 'c-ice', 4.5, 'texto sobre chip hielo'],
  ['c-soft', 'c-ink', 4.5, 'pie de imagen sobre oscuro'],
  ['c-ink', 'c-paper', 4.5, 'texto sobre claro'],
  ['c-ink', 'c-paper-2', 4.5, 'texto en tarjeta clara'],
  ['c-mut-light', 'c-paper', 4.5, 'texto secundario sobre claro'],
  ['c-mut-light', 'c-paper-2', 4.5, 'texto secundario en tarjeta clara'],
  ['c-accent-deep', 'c-paper', 4.5, 'acento como texto sobre claro'],
  ['c-accent-deep', 'c-paper-2', 4.5, 'acento como texto en tarjeta clara'],
  ['c-paper-2', 'c-accent-deep', 4.5, 'texto blanco sobre acento oscuro'],
  ['c-border-light', 'c-paper', 3, 'borde de control sobre claro'],
  ['c-border-light', 'c-paper-2', 3, 'borde de control en tarjeta clara'],
  ['c-blue-deep', 'c-paper', 4.5, 'azul como texto sobre claro'],
  ['c-blue-deep', 'c-paper-2', 3, 'marcador azul en tarjeta clara'],
];

let fallos = 0;
for (const [a, b, min, nota] of PARES) {
  if (!v[a] || !v[b]) { console.log(`FALTA  ${a} o ${b} no está definido en la paleta`); fallos++; continue; }
  const r = razon(v[a], v[b]);
  const ok = r >= min;
  if (!ok) fallos++;
  console.log(`${ok ? 'OK    ' : 'FALLA '} ${r.toFixed(2).padStart(5)} (mín ${min})  ${a} sobre ${b}: ${nota}`);
}
const rCian = razon(v['c-accent'], v['c-paper']);
console.log(`INFO   ${rCian.toFixed(2).padStart(5)}  c-accent sobre c-paper: NO usar el cian puro como texto ni línea en el tema claro`);
if (rCian >= 3) { console.log('FALLA  el aviso de arriba ya no aplica: revisar la paleta'); fallos++; }
console.log(fallos === 0 ? `OK: ${PARES.length} pares cumplen` : `FALLA: ${fallos} pares`);
process.exit(fallos === 0 ? 0 : 1);
