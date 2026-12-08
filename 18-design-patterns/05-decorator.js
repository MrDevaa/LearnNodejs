// Lancer : node 18-design-patterns/05-decorator.js
// DECORATOR : ajouter des comportements à un objet en l'ENVELOPPANT, sans modifier sa classe.

// --- Le service de base ---
class ServiceMeteo {
  #appels = 0;
  async temperature(ville) {
    this.#appels++;
    await new Promise((r) => setTimeout(r, 50)); // simule un appel réseau lent
    if (Math.random() < 0.3) throw new Error('API indisponible');
    return { ville, temp: 15 + (ville.length % 10), appel: this.#appels };
  }
}

// --- Décorateurs : même interface (temperature), comportement ajouté ---
class AvecLog {
  #service;
  constructor(service) { this.#service = service; }
  async temperature(ville) {
    const debut = performance.now();
    try {
      const r = await this.#service.temperature(ville);
      console.log(`  [log] temperature(${ville}) OK en ${(performance.now() - debut).toFixed(0)} ms`);
      return r;
    } catch (err) {
      console.log(`  [log] temperature(${ville}) ÉCHEC : ${err.message}`);
      throw err;
    }
  }
}

class AvecRetry {
  #service;
  #essais;
  constructor(service, essais = 5) { this.#service = service; this.#essais = essais; }
  async temperature(ville) {
    for (let i = 1; ; i++) {
      try {
        return await this.#service.temperature(ville);
      } catch (err) {
        if (i >= this.#essais) throw err;
      }
    }
  }
}

class AvecCache {
  #service;
  #cache = new Map();
  #ttl;
  constructor(service, ttlMs = 60_000) { this.#service = service; this.#ttl = ttlMs; }
  async temperature(ville) {
    const entree = this.#cache.get(ville);
    if (entree && Date.now() - entree.date < this.#ttl) {
      console.log(`  [cache] ${ville} servi depuis le cache`);
      return entree.valeur;
    }
    const valeur = await this.#service.temperature(ville);
    this.#cache.set(ville, { valeur, date: Date.now() });
    return valeur;
  }
}

// On empile les décorateurs comme des poupées russes : cache -> retry -> log -> service
const service = new AvecCache(new AvecRetry(new AvecLog(new ServiceMeteo())));

console.log('1er appel Paris :', await service.temperature('Paris'));
console.log('2e appel Paris  :', await service.temperature('Paris'));
console.log('Appel Lyon      :', await service.temperature('Lyon'));

// --- Version fonctionnelle (très courante en JS) : une fonction qui enveloppe une fonction ---
function memoiser(fn) {
  const cache = new Map();
  return (n) => {
    if (!cache.has(n)) cache.set(n, fn(n));
    return cache.get(n);
  };
}
const fib = memoiser((n) => (n < 2 ? n : fib(n - 1) + fib(n - 2)));
console.log('\nfib(70) mémoïsé :', fib(70)); // au-delà de 78, on dépasse Number.MAX_SAFE_INTEGER
