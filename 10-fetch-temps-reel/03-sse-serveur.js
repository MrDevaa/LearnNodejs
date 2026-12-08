// Lancer : node 10-fetch-temps-reel/03-sse-serveur.js
// Ouvre http://localhost:3000 dans plusieurs onglets : chacun reçoit les événements en direct.
//
// Server-Sent Events : une réponse HTTP qui ne se termine jamais. Le serveur écrit
// des messages au format "data: ...\n\n" quand il veut.

import http from 'node:http';

const clients = new Set();

const page = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>SSE</title>
<body style="font-family:system-ui;max-width:600px;margin:2rem auto">
<h1>📈 Cours en temps réel (SSE)</h1>
<p>Clients connectés : <b id="clients">?</b></p>
<ul id="log"></ul>
<script>
  const source = new EventSource('/flux'); // API native du navigateur, reconnexion auto
  source.addEventListener('cours', (e) => {
    const { action, prix, heure } = JSON.parse(e.data);
    const li = document.createElement('li');
    li.textContent = heure + ' — ' + action + ' : ' + prix + ' €';
    document.getElementById('log').prepend(li);
  });
  source.addEventListener('clients', (e) => document.getElementById('clients').textContent = e.data);
</script></body></html>`;

function diffuser(evenement, donnees) {
  const message = `event: ${evenement}\ndata: ${JSON.stringify(donnees)}\n\n`;
  for (const res of clients) res.write(message);
}

const serveur = http.createServer((req, res) => {
  if (req.url === '/flux') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('retry: 3000\n\n'); // le navigateur se reconnecte après 3 s si coupure
    clients.add(res);
    diffuser('clients', clients.size);
    req.on('close', () => {
      clients.delete(res);
      diffuser('clients', clients.size);
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page);
});

// Simule des cours de bourse
const actions = { NODE: 100, DENO: 80, RUST: 120 };
setInterval(() => {
  const [action] = Object.keys(actions).toSorted(() => Math.random() - 0.5);
  actions[action] = +(actions[action] * (1 + (Math.random() - 0.5) / 20)).toFixed(2);
  diffuser('cours', { action, prix: actions[action], heure: new Date().toLocaleTimeString('fr-FR') });
}, 1000);

serveur.listen(3000, () => console.log('🚀 http://localhost:3000'));
