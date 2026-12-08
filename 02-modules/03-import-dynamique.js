// Lancer : node 02-modules/03-import-dynamique.js [fr|en]

// Top-level await : en ESM on peut utiliser await directement à la racine du fichier
const langue = process.argv[2] ?? 'fr';

// import() dynamique : charge un module à la demande (renvoie une Promise)
// Utile pour : chargement conditionnel, plugins, réduire le temps de démarrage
const traductions = {
  fr: () => ({ bonjour: 'Bonjour', auRevoir: 'Au revoir' }),
  en: () => ({ bonjour: 'Hello', auRevoir: 'Goodbye' }),
};

const t = (traductions[langue] ?? traductions.fr)();
console.log(t.bonjour, '!');

// Import dynamique d'un vrai module
const { additionner } = await import('./01-esm/math.js');
console.log('Import dynamique : 2 + 2 =', additionner(2, 2));

// Import conditionnel d'un module natif
if (process.platform === 'win32') {
  const os = await import('node:os');
  console.log('Windows détecté, version :', os.release());
}

console.log(t.auRevoir, '!');
