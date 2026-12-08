// Lancer : node 02-modules/02-commonjs/main.cjs

const { additionner, soustraire } = require('./math.cjs');
const path = require('node:path');

console.log('10 + 5 =', additionner(10, 5));
console.log('10 - 5 =', soustraire(10, 5));

// En CommonJS, __dirname et __filename existent directement
console.log('__dirname  :', __dirname);
console.log('__filename :', path.basename(__filename));

// Depuis Node 22.12 : require() peut charger un module ESM synchrone
const esm = require('../01-esm/math.js');
console.log('require(esm) ->', esm.additionner(1, 1));
