// Uso: node scripts/verificar-diseno-compartido.mjs [ruta-al-otro-repo] [--estricto]
// Compara con SHA-256 (ignorando CRLF/LF) los archivos de diseño que deben ser idénticos en el portafolio y en carrerable.com.
// Sin --estricto, si el otro repo no está en disco avisa y sale con 0 (para que un CI sin el otro repo no falle).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const nombre = JSON.parse(readFileSync(join(aqui, 'package.json'), 'utf8')).name;
const soyPortafolio = nombre === 'carrerable-portfolio';
const porDefecto = soyPortafolio ? resolve(aqui, '../../carrerable-landing-blog/sitio') : resolve(aqui, '../../Portafolio/site');
const arg = process.argv.slice(2).find((a) => !a.startsWith('--'));
const otro = resolve(arg ?? porDefecto);
const estricto = process.argv.includes('--estricto');

// [ruta en el portafolio, ruta en carrerable.com]
const UI = ['Background', 'Button', 'Card', 'Chip', 'Frame', 'MetricCard', 'Section', 'SectionHeader', 'SideRail', 'Words'];
const PARES = [
  ['src/styles/paleta-azul.css', 'src/styles/paleta-azul.css'],
  ['src/styles/tokens.css', 'src/styles/pf/tokens.css'],
  ['src/styles/base.css', 'src/styles/pf/base.css'],
  ['src/scripts/site.ts', 'src/scripts/pf/site.ts'],
  ['scripts/verificar-paleta.mjs', 'scripts/verificar-paleta.mjs'],
  ...UI.map((n) => [`src/components/ui/${n}.astro`, `src/components/ui/${n}.astro`]),
];

if (!existsSync(otro)) {
  console.log(`${estricto ? 'FALLA' : 'AVISO'}: no existe ${otro}`);
  process.exit(estricto ? 1 : 0);
}
const hash = (ruta) => createHash('sha256').update(readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n')).digest('hex');
let fallos = 0;
for (const [p, s] of PARES) {
  const miRuta = join(aqui, soyPortafolio ? p : s);
  const suRuta = join(otro, soyPortafolio ? s : p);
  if (!existsSync(miRuta) || !existsSync(suRuta)) { console.log(`FALTA  ${!existsSync(miRuta) ? miRuta : suRuta}`); fallos++; continue; }
  if (hash(miRuta) !== hash(suRuta)) { console.log(`DIFIERE ${p}`); fallos++; }
}
console.log(fallos === 0 ? `OK: ${PARES.length} archivos idénticos` : `FALLA: ${fallos} de ${PARES.length}`);
process.exit(fallos === 0 ? 0 : 1);
