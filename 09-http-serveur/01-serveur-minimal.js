// Lancer : node --watch 09-http-serveur/01-serveur-minimal.js
// Puis ouvre http://localhost:3000

import http from 'node:http';

const PORT = Number(process.env.PORT ?? 3000);

// La fonction est appelée à CHAQUE requête
const serveur = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`
    <h1>Bonjour depuis Node.js ${process.version} 👋</h1>
    <p>Tu as demandé : <code>${req.method} ${req.url}</code></p>
    <p>Ton navigateur : ${req.headers['user-agent']}</p>
  `);
});

// Démarrer
serveur.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT} (Ctrl+C pour arrêter)`);
});

// Erreur classique : port déjà occupé
serveur.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Le port ${PORT} est déjà utilisé. Essaie : PORT=3001 node ...`);
    process.exit(1);
  }
  throw err;
});

// Arrêt propre : on n'accepte plus de connexions, on termine celles en cours
function arreter() {
  console.log('\nArrêt du serveur...');
  serveur.close(() => {
    console.log('Serveur arrêté.');
    process.exit(0);
  });
  serveur.closeAllConnections(); // ferme aussi les connexions keep-alive inactives
}
process.on('SIGINT', arreter);
process.on('SIGTERM', arreter);
