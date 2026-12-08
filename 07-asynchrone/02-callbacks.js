// Lancer : node 07-asynchrone/02-callbacks.js

import { promisify, callbackify } from 'node:util';

// Convention Node "error-first callback" : callback(erreur, resultat)
function chercherUtilisateur(id, callback) {
  setTimeout(() => {
    if (id <= 0) return callback(new Error('ID invalide'));
    callback(null, { id, nom: `Utilisateur${id}` });
  }, 100);
}

function chercherCommandes(utilisateur, callback) {
  setTimeout(() => callback(null, [`cmd-${utilisateur.id}-A`, `cmd-${utilisateur.id}-B`]), 100);
}

function chercherDetails(commande, callback) {
  setTimeout(() => callback(null, { commande, montant: 42 }), 100);
}

// --- Le "callback hell" (pyramide de la mort) ---
chercherUtilisateur(1, (err, user) => {
  if (err) return console.error(err.message);
  chercherCommandes(user, (err, commandes) => {
    if (err) return console.error(err.message);
    chercherDetails(commandes[0], (err, details) => {
      if (err) return console.error(err.message);
      console.log('Callback hell ->', user.nom, details);
    });
  });
});

// --- Gestion d'erreur ---
chercherUtilisateur(-1, (err) => {
  if (err) console.log('Erreur reçue dans le callback :', err.message);
});

// --- La solution : promisify transforme une fonction à callback en fonction à Promise ---
const chercherUtilisateurP = promisify(chercherUtilisateur);
const chercherCommandesP = promisify(chercherCommandes);
const chercherDetailsP = promisify(chercherDetails);

const user = await chercherUtilisateurP(2);
const commandes = await chercherCommandesP(user);
const details = await chercherDetailsP(commandes[0]);
console.log('Avec promisify + await ->', user.nom, details);

// L'inverse existe : callbackify
const asyncDouble = async (n) => n * 2;
callbackify(asyncDouble)(21, (err, r) => console.log('callbackify ->', r));
