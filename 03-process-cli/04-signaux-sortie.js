// Lancer : node 03-process-cli/04-signaux-sortie.js
// Puis appuie sur Ctrl+C pour voir l'arrêt propre.

let compteur = 0;
const timer = setInterval(() => {
  compteur++;
  console.log(`Travail en cours... (${compteur})`);
  if (compteur === 10) arreter('fin normale');
}, 500);

// Ctrl+C envoie le signal SIGINT
process.on('SIGINT', () => arreter('Ctrl+C reçu'));
// SIGTERM : signal envoyé par Docker, Kubernetes, PM2... pour arrêter le process
process.on('SIGTERM', () => arreter('SIGTERM reçu'));

function arreter(raison) {
  console.log(`\nArrêt propre : ${raison}`);
  clearInterval(timer);
  // Ici : fermer la base de données, le serveur, sauvegarder...
  process.exitCode = 0; // le programme se terminera seul quand plus rien ne tourne
}

// Événement émis juste avant la sortie (code synchrone uniquement !)
process.on('exit', (code) => {
  console.log(`Le process se termine avec le code ${code}`);
});

// Filet de sécurité pour les erreurs non gérées (à logger, puis quitter)
process.on('uncaughtException', (err) => {
  console.error('Erreur non capturée :', err.message);
  process.exit(1);
});
process.on('unhandledRejection', (raison) => {
  console.error('Promise rejetée non gérée :', raison);
  process.exit(1);
});
