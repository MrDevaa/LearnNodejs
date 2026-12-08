// Lancer : node 10-fetch-temps-reel/04-websocket-client.js
// WebSocket est un client GLOBAL dans Node 22+ (même API que le navigateur).
// Serveur d'écho public : il renvoie chaque message reçu.

const URL_ECHO = 'wss://echo.websocket.org';

const ws = new WebSocket(URL_ECHO);
let recus = 0;

ws.addEventListener('open', () => {
  console.log('✅ Connecté à', URL_ECHO);
  ws.send('Bonjour depuis Node.js !');
  ws.send(JSON.stringify({ type: 'ping', heure: Date.now() }));
});

ws.addEventListener('message', (evenement) => {
  recus++;
  console.log('📩 Reçu :', evenement.data);
  if (recus >= 3) ws.close(1000, 'terminé'); // le 1er message est un message d'accueil du serveur
});

ws.addEventListener('close', (e) => console.log(`🔌 Fermé (code ${e.code})`));
ws.addEventListener('error', () => console.error('❌ Erreur de connexion (pas d\'Internet ?)'));

// Pour créer un SERVEUR WebSocket, Node n'a pas (encore) de module natif :
// on utilise le paquet "ws" :  npm install ws
//   import { WebSocketServer } from 'ws';
//   const wss = new WebSocketServer({ port: 8080 });
//   wss.on('connection', (socket) => socket.on('message', (m) => socket.send(m)));
