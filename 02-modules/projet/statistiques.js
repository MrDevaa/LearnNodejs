export function moyenne(nombres) {
  if (nombres.length === 0) throw new Error('Liste vide');
  return somme(nombres) / nombres.length;
}

export function mediane(nombres) {
  const tries = nombres.toSorted((a, b) => a - b);
  const milieu = Math.floor(tries.length / 2);
  return tries.length % 2 ? tries[milieu] : (tries[milieu - 1] + tries[milieu]) / 2;
}

export function ecartType(nombres) {
  const m = moyenne(nombres);
  return Math.sqrt(moyenne(nombres.map((n) => (n - m) ** 2)));
}

// Fonction interne non exportée
function somme(nombres) {
  return nombres.reduce((acc, n) => acc + n, 0);
}
