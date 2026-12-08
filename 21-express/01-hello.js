// Lancer : node 21-express/01-hello.js   (après "npm install" dans 21-express)
// Puis : http://localhost:3000  et  http://localhost:3000/api/sante

import express from 'express';

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.get('/', (req, res) => {
  res.send('<h1>Bonjour depuis Express 👋</h1><a href="/api/sante">/api/sante</a>');
});

app.get('/api/sante', (req, res) => {
  res.json({ statut: 'ok', node: process.version, heure: new Date().toISOString() });
});

const serveur = app.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));

// app.listen renvoie un serveur node:http classique : tout ce que tu sais reste valable
process.on('SIGINT', () => serveur.close(() => process.exit(0)));
