// Lancer : node 09-http-serveur/02-routage.js
// Essaie : http://localhost:3000/  /a-propos  /bonjour?nom=Ana  /produits/42  /inconnu

import http from 'node:http';

// Table de routage : méthode + motif d'URL -> fonction
const routes = [
  {
    methode: 'GET',
    motif: new URLPattern({ pathname: '/' }),
    action: (_req, res) => envoyer(res, 200, '<h1>Accueil</h1><a href="/a-propos">À propos</a>'),
  },
  {
    methode: 'GET',
    motif: new URLPattern({ pathname: '/a-propos' }),
    action: (_req, res) => envoyer(res, 200, '<h1>À propos</h1><p>Serveur 100 % natif.</p>'),
  },
  {
    methode: 'GET',
    motif: new URLPattern({ pathname: '/bonjour' }),
    action: (_req, res, { query }) => envoyer(res, 200, `<h1>Bonjour ${echapper(query.get('nom') ?? 'inconnu')} !</h1>`),
  },
  {
    methode: 'GET',
    motif: new URLPattern({ pathname: '/produits/:id' }),
    action: (_req, res, { params }) => envoyer(res, 200, `<h1>Produit n°${echapper(params.id)}</h1>`),
  },
];

function envoyer(res, statut, html) {
  res.writeHead(statut, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

// Sécurité : ne jamais insérer une saisie utilisateur dans du HTML sans l'échapper (XSS)
function echapper(texte) {
  return texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

const serveur = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  for (const route of routes) {
    const resultat = route.motif.exec({ pathname: url.pathname });
    if (resultat && route.methode === req.method) {
      return route.action(req, res, { params: resultat.pathname.groups, query: url.searchParams });
    }
  }
  envoyer(res, 404, `<h1>404</h1><p>${echapper(url.pathname)} n'existe pas.</p>`);
});

serveur.listen(3000, () => console.log('🚀 http://localhost:3000'));
