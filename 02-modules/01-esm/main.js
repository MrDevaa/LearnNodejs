// Lancer : node 02-modules/01-esm/main.js

import Calculatrice, { PI, additionner, multiplier } from './math.js';
import * as math from './math.js';

console.log('PI =', PI);
console.log('2 + 3 =', additionner(2, 3));
console.log('Toutes les exportations :', Object.keys(math));

const calc = new Calculatrice();
calc.calculer(additionner, 10, 5);
calc.calculer(multiplier, 4, 7);
console.log(calc.historique);

// console.log(SECRET); // ❌ ReferenceError : SECRET n'est pas exporté
