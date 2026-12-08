// PROJET 02 : mini-bibliothèque de maths découpée en modules
// Lancer : node 02-modules/projet/app.js
//
// Structure :
//   geometrie.js     -> fonctions d'aires
//   statistiques.js  -> moyenne, médiane, écart-type
//   index.js         -> ré-exporte tout (API publique de la bibliothèque)
//   app.js           -> utilise la bibliothèque

import { aireCercle, aireRectangle, aireTriangle, stats } from './index.js';

console.log('Aire cercle r=2       :', aireCercle(2).toFixed(2));
console.log('Aire rectangle 3x4    :', aireRectangle(3, 4));
console.log('Aire triangle b=6 h=2 :', aireTriangle(6, 2));

const notes = [12, 15, 9, 18, 14, 11];
console.log('\nNotes :', notes);
console.log('Moyenne    :', stats.moyenne(notes).toFixed(2));
console.log('Médiane    :', stats.mediane(notes));
console.log('Écart-type :', stats.ecartType(notes).toFixed(2));
