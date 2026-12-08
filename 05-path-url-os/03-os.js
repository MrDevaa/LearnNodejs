// Lancer : node 05-path-url-os/03-os.js

import os from 'node:os';

const enGo = (octets) => (octets / 1024 ** 3).toFixed(2) + ' Go';

console.log('Système        :', os.type(), os.release(), `(${os.platform()} ${os.arch()})`);
console.log('Version        :', os.version());
console.log('Nom machine    :', os.hostname());
console.log('Utilisateur    :', os.userInfo().username);
console.log('Dossier perso  :', os.homedir());
console.log('Dossier temp   :', os.tmpdir());
console.log('CPU            :', os.cpus()[0]?.model.trim(), `× ${os.availableParallelism()} cœurs`);
console.log('Mémoire totale :', enGo(os.totalmem()));
console.log('Mémoire libre  :', enGo(os.freemem()));
console.log('Allumé depuis  :', (os.uptime() / 3600).toFixed(1), 'heures');
console.log('Fin de ligne   :', JSON.stringify(os.EOL));

// Interfaces réseau (adresses IPv4 non internes)
const ips = Object.entries(os.networkInterfaces())
  .flatMap(([nom, adresses]) => adresses.map((a) => ({ nom, ...a })))
  .filter((a) => a.family === 'IPv4' && !a.internal)
  .map((a) => `${a.nom}: ${a.address}`);
console.log('Adresses IP    :', ips);
