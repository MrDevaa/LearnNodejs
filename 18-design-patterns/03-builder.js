// Lancer : node 18-design-patterns/03-builder.js
// BUILDER : construire un objet complexe étape par étape, avec une API fluide (chaînage).

class RequeteSql {
  constructor({ table, colonnes, conditions, parametres, tri, limite }) {
    this.table = table;
    this.colonnes = colonnes;
    this.conditions = conditions;
    this.parametres = parametres;
    this.tri = tri;
    this.limite = limite;
    Object.freeze(this); // l'objet construit est immuable
  }

  get sql() {
    let sql = `SELECT ${this.colonnes.join(', ')} FROM ${this.table}`;
    if (this.conditions.length) sql += ` WHERE ${this.conditions.join(' AND ')}`;
    if (this.tri) sql += ` ORDER BY ${this.tri}`;
    if (this.limite) sql += ` LIMIT ${this.limite}`;
    return sql;
  }
}

class RequeteSqlBuilder {
  #table;
  #colonnes = ['*'];
  #conditions = [];
  #parametres = [];
  #tri = null;
  #limite = null;

  static depuis(table) {
    const b = new RequeteSqlBuilder();
    b.#table = table;
    return b;
  }

  selectionner(...colonnes) {
    this.#colonnes = colonnes;
    return this; // le chaînage
  }

  ou(condition, ...valeurs) {
    this.#conditions.push(condition);
    this.#parametres.push(...valeurs);
    return this;
  }

  trierPar(colonne, sens = 'ASC') {
    if (!['ASC', 'DESC'].includes(sens)) throw new Error('Sens invalide');
    this.#tri = `${colonne} ${sens}`;
    return this;
  }

  limiter(n) {
    this.#limite = n;
    return this;
  }

  construire() {
    if (!this.#table) throw new Error('Table obligatoire');
    return new RequeteSql({
      table: this.#table, colonnes: this.#colonnes, conditions: this.#conditions,
      parametres: this.#parametres, tri: this.#tri, limite: this.#limite,
    });
  }
}

const requete = RequeteSqlBuilder.depuis('utilisateurs')
  .selectionner('id', 'nom', 'email')
  .ou('age >= ?', 18)
  .ou('ville = ?', 'Lyon')
  .trierPar('nom')
  .limiter(10)
  .construire();

console.log(requete.sql);
console.log('Paramètres :', requete.parametres);

// --- Builder d'objet de configuration (très courant en JS : on passe un objet d'options) ---
class Email {
  #a = [];
  #cc = [];
  #sujet = '';
  #corps = '';
  #pieces = [];

  a(...adresses) { this.#a.push(...adresses); return this; }
  cc(...adresses) { this.#cc.push(...adresses); return this; }
  sujet(texte) { this.#sujet = texte; return this; }
  corps(texte) { this.#corps = texte; return this; }
  joindre(nom) { this.#pieces.push(nom); return this; }

  envoyer() {
    if (this.#a.length === 0) throw new Error('Au moins un destinataire');
    return `📧 À: ${this.#a.join(', ')} | CC: ${this.#cc.join(', ') || '-'} | "${this.#sujet}" | ${this.#pieces.length} PJ`;
  }
}

console.log(new Email().a('ana@ex.com').cc('chef@ex.com').sujet('Rapport').corps('Ci-joint').joindre('rapport.pdf').envoyer());
