// Lancer : node 03-process-cli/01-process.js

console.log('Version de Node   :', process.version);
console.log('Versions moteurs  :', { v8: process.versions.v8, uv: process.versions.uv });
console.log('Plateforme / CPU  :', process.platform, process.arch);
console.log('PID               :', process.pid);
console.log('Dossier courant   :', process.cwd());
console.log('Exécutable node   :', process.execPath);
console.log('Temps d\'exécution :', process.uptime().toFixed(3), 's');

// Mémoire (en Mo)
const mem = process.memoryUsage();
console.log('Mémoire heap utilisée :', (mem.heapUsed / 1024 / 1024).toFixed(1), 'Mo');

// Variables d'environnement
console.log('Variable PATH définie ?', Boolean(process.env.PATH));
console.log('NODE_ENV :', process.env.NODE_ENV ?? '(non défini)');

// Mesure de temps haute précision
const debut = process.hrtime.bigint();
for (let i = 0; i < 1e6; i++);
const fin = process.hrtime.bigint();
console.log(`Boucle : ${(fin - debut) / 1000n} µs`);

// Écrire directement sur stdout (sans retour à la ligne automatique)
process.stdout.write('Écrit avec process.stdout.write\n');
process.stderr.write('Écrit sur la sortie d\'erreur\n');
