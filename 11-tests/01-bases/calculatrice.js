export function additionner(a, b) {
  return a + b;
}

export function diviser(a, b) {
  if (b === 0) throw new RangeError('Division par zéro');
  return a / b;
}

export function moyenne(nombres) {
  if (!Array.isArray(nombres) || nombres.length === 0) {
    throw new TypeError('Il faut un tableau non vide');
  }
  return nombres.reduce((s, n) => s + n, 0) / nombres.length;
}

export function estPremier(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}
