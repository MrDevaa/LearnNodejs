// Lancer : node 07-asynchrone/04-async-await.js

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

async function recupererPrix(produit) {
  await attendre(200); // simule un appel réseau de 200 ms
  if (produit === 'inconnu') throw new Error(`Produit "${produit}" introuvable`);
  return { produit, prix: produit.length * 10 };
}

// Une fonction async renvoie TOUJOURS une Promise
console.log('async renvoie :', recupererPrix('pomme') instanceof Promise);

// --- Séquentiel : 3 × 200 ms = ~600 ms ---
console.time('séquentiel');
const a = await recupererPrix('pomme');
const b = await recupererPrix('poire');
const c = await recupererPrix('kiwi');
console.timeEnd('séquentiel');
console.log([a, b, c]);

// --- Parallèle : ~200 ms ✅ (quand les appels sont indépendants) ---
console.time('parallèle');
const resultats = await Promise.all(['pomme', 'poire', 'kiwi'].map(recupererPrix));
console.timeEnd('parallèle');
console.log(resultats);

// --- Gestion des erreurs avec try/catch ---
try {
  await recupererPrix('inconnu');
} catch (err) {
  console.log('Erreur capturée :', err.message);
}

// --- Piège : forEach ne sait pas attendre ! ---
console.log('--- for...of attend chaque itération ---');
for (const p of ['a', 'b']) {
  const { prix } = await recupererPrix(p);
  console.log(p, prix);
}

// --- Itérateur asynchrone et for await ---
async function* compteARebours(n) {
  while (n > 0) {
    await attendre(100);
    yield n--;
  }
}
for await (const n of compteARebours(3)) console.log('compte à rebours :', n);

// --- Erreur avec une cause (chaînage d'erreurs) ---
try {
  try {
    await recupererPrix('inconnu');
  } catch (err) {
    throw new Error('Impossible de calculer le panier', { cause: err });
  }
} catch (err) {
  console.log(err.message, '<- cause :', err.cause.message);
}
