// Utilisé par 01-singleton.js : ce module n'est évalué qu'UNE fois.
class Compteur {
  valeur = 0;
  incrementer() {
    this.valeur++;
  }
}

console.log('📦 singleton-module.js évalué');
export const compteur = new Compteur();
