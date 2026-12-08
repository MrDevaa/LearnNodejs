// Lancer : node 21-express/06-statique-securite.js
// Puis : http://localhost:3000  (page servie par express.static)
//        curl -I http://localhost:3000/api/info   (voir les en-têtes de sécurité ajoutés par helmet)

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { join } from 'node:path';

const app = express();

// helmet : ajoute des en-têtes HTTP de sécurité (Content-Security-Policy, X-Frame-Options...)
app.use(helmet());

// cors : autorise des sites d'AUTRES domaines à appeler l'API depuis le navigateur
app.use(
  cors({
    origin: ['http://localhost:5173', 'https://mon-site.fr'], // liste blanche
    methods: ['GET', 'POST'],
  }),
);

// Masque l'en-tête "X-Powered-By: Express" (helmet le fait aussi)
app.disable('x-powered-by');

// Limite la taille des corps JSON
app.use(express.json({ limit: '100kb' }));

// Fichiers statiques : tout le dossier public/ est servi (HTML, CSS, images...)
// La protection contre "../" est intégrée.
app.use(express.static(join(import.meta.dirname, 'public'), { maxAge: '1h' }));

app.get('/api/info', (req, res) => {
  res.json({ message: 'Regarde les en-têtes de cette réponse', ip: req.ip });
});

app.listen(3000, () => console.log('🚀 http://localhost:3000'));
