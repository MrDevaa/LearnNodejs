// Lancer : node 17-poo-avancee/07-solid.js
//
// SOLID : 5 principes pour un code objet maintenable (Robert C. Martin, "Clean Code")

// =====================================================================
// S — Single Responsibility : une classe = une seule raison de changer
// =====================================================================
// ❌ Une classe qui fait tout : calcul, formatage, sauvegarde, email...
// ✅ On sépare :
class Facture {
  constructor(lignes) { this.lignes = lignes; }
  get total() { return this.lignes.reduce((s, l) => s + l.prix * l.qte, 0); }
}
class FactureFormateur {
  texte(facture) { return facture.lignes.map((l) => `${l.nom} x${l.qte}`).join(', ') + ` = ${facture.total} €`; }
}
class FactureDepot {
  #stockage = [];
  sauvegarder(facture) { this.#stockage.push(facture); return this.#stockage.length; }
}
const facture = new Facture([{ nom: 'Livre', prix: 20, qte: 2 }, { nom: 'Stylo', prix: 2, qte: 5 }]);
console.log('S :', new FactureFormateur().texte(facture), '| sauvegardée n°', new FactureDepot().sauvegarder(facture));

// =====================================================================
// O — Open/Closed : ouvert à l'extension, fermé à la modification
// =====================================================================
// On ajoute une nouvelle remise en créant une classe, sans toucher au calculateur.
class RemiseAucune { appliquer(m) { return m; } }
class RemisePourcentage { constructor(p) { this.p = p; } appliquer(m) { return m * (1 - this.p / 100); } }
class RemiseFixe { constructor(v) { this.v = v; } appliquer(m) { return Math.max(0, m - this.v); } }
const calculerPrix = (montant, remise = new RemiseAucune()) => remise.appliquer(montant);
console.log('O :', calculerPrix(100), calculerPrix(100, new RemisePourcentage(20)), calculerPrix(100, new RemiseFixe(15)));

// =====================================================================
// L — Liskov Substitution : une sous-classe doit pouvoir remplacer sa classe mère
// =====================================================================
// ❌ Pingouin extends Oiseau avec voler() qui lève une erreur => casse le code qui attend un Oiseau.
// ✅ On modélise mieux : tous les oiseaux se déplacent, seuls certains volent.
class Oiseau { seDeplacer() { return 'se déplace'; } }
class OiseauVolant extends Oiseau { seDeplacer() { return 'vole'; } }
class Pingouin extends Oiseau { seDeplacer() { return 'nage et marche'; } }
console.log('L :', [new OiseauVolant(), new Pingouin()].map((o) => `${o.constructor.name} ${o.seDeplacer()}`).join(' | '));

// =====================================================================
// I — Interface Segregation : plusieurs petites interfaces plutôt qu'une grosse
// =====================================================================
// ❌ interface Machine { imprimer(); scanner(); faxer(); } => une imprimante simple doit "faxer" ?!
// ✅ Petits contrats composables (mixins)
const PeutImprimer = (B) => class extends B { imprimer(doc) { return `🖨 ${doc}`; } };
const PeutScanner = (B) => class extends B { scanner() { return '📠 scan.pdf'; } };
class Appareil {}
class ImprimanteSimple extends PeutImprimer(Appareil) {}
class Multifonction extends PeutScanner(PeutImprimer(Appareil)) {}
console.log('I :', new ImprimanteSimple().imprimer('cv.pdf'), '|', new Multifonction().scanner());

// =====================================================================
// D — Dependency Inversion : dépendre d'abstractions, pas d'implémentations
// =====================================================================
// ❌ class ServiceCommande { constructor() { this.db = new MySQLDatabase(); } }  // couplage fort
// ✅ La dépendance est INJECTÉE : on peut passer une vraie BDD, un fichier, ou un faux pour les tests.
class ServiceCommande {
  #depot;
  #notifieur;
  constructor(depot, notifieur) {
    this.#depot = depot;
    this.#notifieur = notifieur;
  }
  passer(commande) {
    const id = this.#depot.enregistrer(commande);
    this.#notifieur.notifier(`Commande ${id} enregistrée`);
    return id;
  }
}
const depotMemoire = { donnees: [], enregistrer(c) { this.donnees.push(c); return this.donnees.length; } };
const notifieurConsole = { notifier: (msg) => console.log('D :', msg) };
new ServiceCommande(depotMemoire, notifieurConsole).passer({ produit: 'Livre' });
