// Lancer : node 15-workers-process/04-cluster.js
// Puis rafraîchis http://localhost:3000 plusieurs fois : différents PID répondent.
//
// Le processus "primaire" crée un processus "worker" par cœur. Tous partagent le port 3000 ;
// l'OS/Node répartit les connexions entre eux.
// (En production on utilise souvent PM2, Docker/Kubernetes ou un load balancer.)
// Note Windows : la répartition n'y est pas en "round-robin", un même worker peut donc
// répondre plusieurs fois de suite avec curl. Teste /crash pour voir le redémarrage.

import cluster from 'node:cluster';
import http from 'node:http';
import os from 'node:os';

const NB_WORKERS = Math.min(4, os.availableParallelism());

if (cluster.isPrimary) {
  console.log(`👑 Primaire ${process.pid} : démarrage de ${NB_WORKERS} workers`);
  for (let i = 0; i < NB_WORKERS; i++) cluster.fork();

  let arretEnCours = false;

  // Si un worker plante, on en relance un (haute disponibilité)
  cluster.on('exit', (worker, code) => {
    if (arretEnCours) return; // pas de redémarrage pendant l'arrêt
    console.log(`💀 Worker ${worker.process.pid} mort (code ${code}), redémarrage...`);
    cluster.fork();
  });

  // Arrêt propre : on demande à chaque worker de se déconnecter
  const arreter = () => {
    arretEnCours = true;
    console.log('\n👑 Arrêt des workers...');
    cluster.disconnect(() => process.exit(0));
  };
  process.on('SIGINT', arreter);
  process.on('SIGTERM', arreter);
} else {
  // Ctrl+C est aussi envoyé aux workers : on laisse le primaire piloter l'arrêt
  process.on('SIGINT', () => {});
  process.on('SIGTERM', () => {});

  http
    .createServer((req, res) => {
      if (req.url === '/crash') process.exit(1); // pour tester le redémarrage
      res.end(`Réponse du worker PID ${process.pid}\n`);
    })
    .listen(3000, () => console.log(`   👷 Worker ${process.pid} prêt sur http://localhost:3000`));
}
