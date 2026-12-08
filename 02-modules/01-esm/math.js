// Module ESM : tout ce qui n'est pas exporté reste privé à ce fichier.

const SECRET = 'invisible depuis les autres fichiers';

export const PI = Math.PI;

export function additionner(a, b) {
  return a + b;
}

export const multiplier = (a, b) => a * b;

// Un seul export par défaut par fichier
export default class Calculatrice {
  #historique = [];

  calculer(operation, a, b) {
    const resultat = operation(a, b);
    this.#historique.push(`${operation.name}(${a}, ${b}) = ${resultat}`);
    return resultat;
  }

  get historique() {
    return [...this.#historique];
  }
}
