#!/usr/bin/env node
// La commande déclarée dans "bin" du package.json.
// La ligne "#!" (shebang) permet de l'exécuter directement sous Linux/macOS.
//
// Essayer :
//   node 20-npm-ecosysteme/projet/bin/bonjour.js Ana --langue es --cadre
//   cd 20-npm-ecosysteme/projet && npm link   -> puis "bonjour-cli Ana" depuis n'importe où
//   npm unlink -g bonjour-cli                 -> pour désinstaller

import { parseArgs } from 'node:util';
import { saluer, languesDisponibles } from '../src/index.js';
import { encadrer, majuscules } from '../src/formats.js';

const { values, positionals } = parseArgs({
  options: {
    langue: { type: 'string', short: 'l', default: 'fr' },
    cadre: { type: 'boolean', short: 'c', default: false },
    crier: { type: 'boolean', default: false },
    aide: { type: 'boolean', short: 'h', default: false },
  },
  allowPositionals: true,
});

if (values.aide || positionals.length === 0) {
  console.log(`Usage : bonjour-cli <nom> [--langue ${languesDisponibles.join('|')}] [--cadre] [--crier]`);
  process.exit(values.aide ? 0 : 1);
}

try {
  let message = saluer(positionals.join(' '), values.langue);
  if (values.crier) message = majuscules(message);
  console.log(values.cadre ? encadrer(message) : message);
} catch (err) {
  console.error(`❌ ${err.message}`);
  process.exitCode = 1;
}
