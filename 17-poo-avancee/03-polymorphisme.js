// Lancer : node 17-poo-avancee/03-polymorphisme.js
//
// Polymorphisme : un même appel (notifier.envoyer()) produit un comportement différent
// selon l'objet réel. Le code appelant n'a pas besoin de connaître la classe exacte.
// => On peut ajouter un nouveau type SANS modifier le code existant.

// --- Classe de base ---
class Notification {
  constructor(destinataire) {
    this.destinataire = destinataire;
  }
  envoyer(message) {
    throw new Error(`${this.constructor.name} doit redéfinir envoyer()`);
  }
  get cout() {
    return 0;
  }
}

class Email extends Notification {
  envoyer(message) {
    return `📧 Email à ${this.destinataire} : "${message}"`;
  }
}

class Sms extends Notification {
  envoyer(message) {
    const tronque = message.length > 20 ? message.slice(0, 17) + '...' : message;
    return `📱 SMS au ${this.destinataire} : "${tronque}"`;
  }
  get cout() {
    return 0.05;
  }
}

class Push extends Notification {
  envoyer(message) {
    return `🔔 Push sur l'appareil ${this.destinataire} : "${message}"`;
  }
}

// --- Code polymorphe : ne connaît que Notification ---
function diffuser(notifications, message) {
  let coutTotal = 0;
  for (const n of notifications) {
    console.log(n.envoyer(message)); // appel polymorphe
    coutTotal += n.cout;
  }
  console.log(`Coût total : ${coutTotal.toFixed(2)} €\n`);
}

diffuser(
  [new Email('ana@ex.com'), new Sms('06 12 34 56 78'), new Push('iPhone-Ana')],
  'Votre commande a été expédiée aujourd\'hui',
);

// Ajouter un nouveau canal : aucune modification de diffuser() ✅ (principe ouvert/fermé)
class Slack extends Notification {
  envoyer(message) {
    return `💬 Slack #${this.destinataire} : ${message}`;
  }
}
diffuser([new Slack('general'), new Email('bob@ex.com')], 'Déploiement terminé');

// --- ❌ Le contre-exemple : sans polymorphisme, chaque nouveau type oblige à modifier ce code ---
function diffuserSansPolymorphisme(n, message) {
  if (n.type === 'email') return `Email : ${message}`;
  else if (n.type === 'sms') return `SMS : ${message}`;
  // ... il faut ajouter un "else if" à chaque nouveau type 😩
}
console.log('Contre-exemple :', diffuserSansPolymorphisme({ type: 'sms' }, 'hello'));

// --- Polymorphisme "à la JavaScript" : avec de simples fonctions ---
const formateurs = {
  json: (donnees) => JSON.stringify(donnees),
  csv: (donnees) => Object.keys(donnees).join(';') + '\n' + Object.values(donnees).join(';'),
  texte: (donnees) => Object.entries(donnees).map(([k, v]) => `${k}: ${v}`).join(', '),
};
const produit = { nom: 'Clavier', prix: 49.9 };
for (const [format, formater] of Object.entries(formateurs)) {
  console.log(`[${format}]`, formater(produit));
}
