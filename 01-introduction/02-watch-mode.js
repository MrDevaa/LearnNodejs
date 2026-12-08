// Lancer : node --watch 01-introduction/02-watch-mode.js
// Modifie le message ci-dessous et sauvegarde : Node relance le fichier tout seul.
// (Ctrl+C pour arrêter)

const message = 'Modifie-moi puis sauvegarde !';

console.log(`[${new Date().toLocaleTimeString('fr-FR')}] ${message}`);

// Un timer pour que le programme reste vivant
setInterval(() => {
  console.log('... toujours en vie');
}, 3000);
