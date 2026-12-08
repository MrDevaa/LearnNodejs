// Lancer : node 18-design-patterns/01-singleton.js
// SINGLETON : garantir qu'une classe n'a qu'UNE instance, accessible globalement.

// --- Version classique : constructeur bloqué + getInstance() ---
class Configuration {
  static #instance = null;
  static #autoriserCreation = false;
  #valeurs = new Map();

  constructor() {
    if (!Configuration.#autoriserCreation) {
      throw new Error('Utilise Configuration.getInstance()');
    }
    this.#valeurs.set('env', process.env.NODE_ENV ?? 'development');
    this.#valeurs.set('port', 3000);
    console.log('⚙️  Configuration créée (une seule fois)');
  }

  static getInstance() {
    if (!Configuration.#instance) {
      Configuration.#autoriserCreation = true;
      Configuration.#instance = new Configuration();
      Configuration.#autoriserCreation = false;
    }
    return Configuration.#instance;
  }

  get(cle) { return this.#valeurs.get(cle); }
  set(cle, valeur) { this.#valeurs.set(cle, valeur); }
}

const c1 = Configuration.getInstance();
const c2 = Configuration.getInstance();
c1.set('port', 8080);
console.log('c1 === c2 ?', c1 === c2, '| port lu depuis c2 :', c2.get('port'));
try {
  new Configuration();
} catch (err) {
  console.log('❌', err.message);
}

// --- Version "Node.js" idiomatique : UN MODULE EST DÉJÀ UN SINGLETON ---
// Un module n'est exécuté qu'une fois ; tous les import reçoivent la même instance.
// Fichier logger.js :
//     class Logger { ... }
//     export const logger = new Logger();
// Partout ailleurs :
//     import { logger } from './logger.js';   // toujours le même objet
const { compteur } = await import('./singleton-module.js');
const { compteur: memeCompteur } = await import('./singleton-module.js');
compteur.incrementer();
memeCompteur.incrementer();
console.log('Module singleton :', compteur === memeCompteur, '| valeur :', compteur.valeur);

// ⚠ Inconvénient du Singleton : état global => difficile à tester.
// Préfère souvent l'injection de dépendances (08-injection-dependances.js).
