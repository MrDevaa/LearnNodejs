// Lancer : node 17-poo-avancee/05-exceptions.js

// --- Une hiérarchie d'exceptions métier ---
class ErreurApplication extends Error {
  constructor(message, { code = 'ERREUR', statut = 500, cause } = {}) {
    super(message, { cause }); // "cause" : l'erreur d'origine (comme new Exception(msg, cause))
    this.name = this.constructor.name; // le nom de la classe, ex : "ErreurValidation"
    this.code = code;
    this.statut = statut;
  }

  toJSON() {
    return { erreur: this.name, code: this.code, message: this.message };
  }
}

class ErreurValidation extends ErreurApplication {
  constructor(champ, message) {
    super(message, { code: 'VALIDATION', statut: 400 });
    this.champ = champ;
  }
}

class ErreurIntrouvable extends ErreurApplication {
  constructor(ressource, id) {
    super(`${ressource} #${id} introuvable`, { code: 'INTROUVABLE', statut: 404 });
  }
}

class ErreurBaseDeDonnees extends ErreurApplication {
  constructor(message, cause) {
    super(message, { code: 'BDD', statut: 503, cause });
  }
}

// --- Code qui lève des exceptions ---
const utilisateurs = new Map([[1, { id: 1, email: 'ana@ex.com' }]]);

function trouverUtilisateur(id) {
  if (!Number.isInteger(id)) throw new ErreurValidation('id', 'L\'id doit être un entier');
  const u = utilisateurs.get(id);
  if (!u) throw new ErreurIntrouvable('Utilisateur', id);
  return u;
}

function requeteBdd() {
  try {
    throw new Error('ECONNREFUSED 127.0.0.1:5432'); // erreur technique de bas niveau
  } catch (err) {
    // On "enveloppe" l'erreur technique dans une erreur métier, en gardant la cause
    throw new ErreurBaseDeDonnees('Base de données indisponible', err);
  }
}

// --- Capture : plusieurs "catch" selon le type avec instanceof ---
function traiter(action) {
  try {
    const resultat = action();
    console.log('✅ Succès :', resultat);
  } catch (err) {
    if (err instanceof ErreurValidation) {
      console.log(`⚠️  [${err.statut}] Champ "${err.champ}" : ${err.message}`);
    } else if (err instanceof ErreurIntrouvable) {
      console.log(`🔍 [${err.statut}] ${err.message}`);
    } else if (err instanceof ErreurApplication) {
      console.log(`💥 [${err.statut}] ${err.message} (cause : ${err.cause?.message})`);
    } else {
      throw err; // erreur inattendue : on ne l'avale pas !
    }
  } finally {
    console.log('   (finally : toujours exécuté, ex : fermer une connexion)');
  }
}

traiter(() => trouverUtilisateur(1));
traiter(() => trouverUtilisateur('abc'));
traiter(() => trouverUtilisateur(42));
traiter(requeteBdd);

// Sérialisation JSON (pratique pour une API)
console.log('\nJSON :', JSON.stringify(new ErreurIntrouvable('Produit', 7)));

// --- AggregateError : plusieurs erreurs d'un coup (ex : validation de formulaire) ---
function validerFormulaire({ nom, email, age }) {
  const erreurs = [];
  if (!nom) erreurs.push(new ErreurValidation('nom', 'Nom requis'));
  if (!email?.includes('@')) erreurs.push(new ErreurValidation('email', 'Email invalide'));
  if (age < 18) erreurs.push(new ErreurValidation('age', 'Il faut être majeur'));
  if (erreurs.length) throw new AggregateError(erreurs, 'Formulaire invalide');
}
try {
  validerFormulaire({ nom: '', email: 'x', age: 15 });
} catch (err) {
  console.log(`\n${err.message} :`, err.errors.map((e) => `${e.champ} -> ${e.message}`));
}

// --- "using" : libération automatique des ressources (Node 24+) ---
class Connexion {
  constructor(nom) {
    this.nom = nom;
    console.log(`\n🔌 Ouverture de ${nom}`);
  }
  requete() {
    return `résultat depuis ${this.nom}`;
  }
  // Appelée automatiquement à la sortie du bloc 
  [Symbol.dispose]() {
    console.log(`🔌 Fermeture de ${this.nom}`);
  }
}

{
  using connexion = new Connexion('db-principale');
  console.log(connexion.requete());
} // <- [Symbol.dispose]() est appelé ici, même en cas d'erreur
