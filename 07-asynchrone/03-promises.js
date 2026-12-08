// Lancer : node 07-asynchrone/03-promises.js

// --- Créer une Promise ---
function lancerDe() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const valeur = Math.ceil(Math.random() * 6);
      if (valeur === 1) reject(new Error('Perdu, tu as fait 1'));
      else resolve(valeur);
    }, 100);
  });
}

// --- Consommer avec then / catch / finally ---
lancerDe()
  .then((v) => {
    console.log('then : dé =', v);
    return v * 10; // la valeur renvoyée passe au then suivant
  })
  .then((v) => console.log('then chaîné :', v))
  .catch((err) => console.log('catch :', err.message))
  .finally(() => console.log('finally : toujours exécuté'));

const attendre = (ms, valeur) => new Promise((r) => setTimeout(() => r(valeur), ms));
const echouer = (ms, msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));

// --- Promise.all : tout en parallèle, échoue si une seule échoue ---
const tous = await Promise.all([attendre(300, 'A'), attendre(100, 'B'), attendre(200, 'C')]);
console.log('Promise.all        :', tous); // l'ordre est conservé !

// --- Promise.allSettled : ne rejette jamais ---
const bilans = await Promise.allSettled([attendre(100, 'ok'), echouer(50, 'ko')]);
console.log('Promise.allSettled :', bilans);

// --- Promise.race : la première terminée ---
console.log('Promise.race       :', await Promise.race([attendre(200, 'lent'), attendre(50, 'rapide')]));

// --- Promise.any : la première réussie ---
console.log('Promise.any        :', await Promise.any([echouer(10, 'x'), attendre(100, 'premier succès')]));

// --- Promise.withResolvers (ES2024) : resolve/reject accessibles de l'extérieur ---
const { promise, resolve } = Promise.withResolvers();
setTimeout(() => resolve('résolue depuis l\'extérieur'), 50);
console.log('withResolvers      :', await promise);

// --- Promise.try (ES2025) : enveloppe une fonction sync OU async ---
if (Promise.try) {
  const r = await Promise.try(() => JSON.parse('{"ok":true}'));
  console.log('Promise.try        :', r);
}
