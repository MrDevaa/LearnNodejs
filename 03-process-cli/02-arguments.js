// Lancer : node 03-process-cli/02-arguments.js --nom Ana -v --age 30 fichier1 fichier2

import { parseArgs } from 'node:util';

// 1) La version brute
console.log('process.argv :', process.argv);
// [0] = chemin de node, [1] = chemin du script, ensuite tes arguments
const argsBruts = process.argv.slice(2);
console.log('Arguments bruts :', argsBruts);

// 2) La version propre avec parseArgs
const { values, positionals } = parseArgs({
  options: {
    nom: { type: 'string', short: 'n', default: 'inconnu' },
    age: { type: 'string' }, // parseArgs ne gère que string et boolean
    verbose: { type: 'boolean', short: 'v', default: false },
    aide: { type: 'boolean', short: 'h' },
  },
  allowPositionals: true, // autorise les arguments sans --option
});

if (values.aide) {
  console.log(`
Usage : node 02-arguments.js [options] [fichiers...]
  -n, --nom <nom>    Ton nom
      --age <age>    Ton âge
  -v, --verbose      Mode bavard
  -h, --aide         Affiche cette aide`);
  process.exit(0);
}

console.log('Options :', values);
console.log('Positionnels :', positionals);

const age = values.age ? Number(values.age) : null;
console.log(`Bonjour ${values.nom}${age ? `, tu as ${age} ans` : ''} !`);
if (values.verbose) console.log('(mode verbose activé)');
