// Lancer : node 16-poo-bases/03-encapsulation.js
//
// Encapsulation : l'état interne est PRIVÉ, on ne peut le modifier qu'à travers des
// méthodes qui garantissent sa cohérence (ex : un solde ne devient jamais négatif).

class CompteBancaire {
  // Champs privés avec # : VRAIMENT inaccessibles hors de la classe (vérifié par le moteur)
  #titulaire;
  #solde = 0;
  #historique = [];

  constructor(titulaire, depotInitial = 0) {
    this.titulaire = titulaire; // passe par le setter => validation
    if (depotInitial > 0) this.deposer(depotInitial);
  }

  // Getter : se lit comme une propriété (compte.solde), sans parenthèses
  get solde() {
    return this.#solde;
  }
  // Pas de setter pour solde => lecture seule depuis l'extérieur

  get titulaire() {
    return this.#titulaire;
  }

  // Setter avec validation
  set titulaire(nom) {
    if (typeof nom !== 'string' || nom.trim().length < 2) {
      throw new TypeError('Le titulaire doit avoir au moins 2 caractères');
    }
    this.#titulaire = nom.trim();
  }

  // On renvoie une COPIE : l'extérieur ne peut pas modifier l'historique interne
  get historique() {
    return structuredClone(this.#historique);
  }

  deposer(montant) {
    this.#verifierMontant(montant);
    this.#solde += montant;
    this.#enregistrer('dépôt', montant);
  }

  retirer(montant) {
    this.#verifierMontant(montant);
    if (montant > this.#solde) throw new Error(`Solde insuffisant (${this.#solde} €)`);
    this.#solde -= montant;
    this.#enregistrer('retrait', montant);
  }

  // Méthodes privées
  #verifierMontant(montant) {
    if (!Number.isFinite(montant) || montant <= 0) throw new RangeError('Montant invalide');
  }

  #enregistrer(type, montant) {
    this.#historique.push({ type, montant, date: new Date().toISOString() });
  }

  // Vérifier si un objet a un champ privé de cette classe (« brand check »)
  static estUnCompte(obj) {
    return #solde in obj;
  }
}

const compte = new CompteBancaire('Ana', 100);
compte.deposer(50);
compte.retirer(30);
console.log(`${compte.titulaire} : ${compte.solde} €`);
console.log('Historique :', compte.historique);

// Tentatives de contourner l'encapsulation
try {
  compte.solde = 1_000_000; // pas de setter : TypeError en mode strict (toujours le cas en ESM)
} catch (err) {
  console.log('❌ compte.solde = 1000000 ->', err.message);
}
console.log('Solde inchangé :', compte.solde);
// compte.#solde = 5;     // ❌ SyntaxError : impossible même d'écrire ce code
console.log('Champs visibles de l\'extérieur :', Object.keys(compte)); // [] : rien !

compte.historique.push({ fraude: true }); // modifie la copie, pas l'original
console.log('Historique intact :', compte.historique.length, 'opérations');

for (const action of [() => compte.retirer(9999), () => compte.deposer(-5), () => (compte.titulaire = 'X')]) {
  try {
    action();
  } catch (err) {
    console.log(`❌ ${err.constructor.name} : ${err.message}`);
  }
}

console.log('estUnCompte(compte) :', CompteBancaire.estUnCompte(compte));
console.log('estUnCompte({})     :', CompteBancaire.estUnCompte({}));

// --- Immutabilité (un objet qui ne change plus après sa création) ---
class Coordonnees {
  #lat;
  #lng;
  constructor(lat, lng) {
    this.#lat = lat;
    this.#lng = lng;
    Object.freeze(this); // plus aucune propriété ne peut être ajoutée/modifiée
  }
  get lat() { return this.#lat; }
  get lng() { return this.#lng; }
  // Pour "modifier", on crée une nouvelle instance (comme les chaînes de caractères)
  avecLat(lat) { return new Coordonnees(lat, this.#lng); }
  equals(autre) { return autre instanceof Coordonnees && autre.lat === this.#lat && autre.lng === this.#lng; }
}
const paris = new Coordonnees(48.85, 2.35);
const autre = paris.avecLat(45.76);
console.log('Immuable :', paris.lat, '->', autre.lat, '| equals :', paris.equals(new Coordonnees(48.85, 2.35)));
