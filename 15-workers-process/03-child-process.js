// Lancer : node 15-workers-process/03-child-process.js

import { exec, execFile, spawn, fork } from 'node:child_process';
import { promisify } from 'node:util';
import { once } from 'node:events';

const execAsync = promisify(exec);
const execFileAsync = promisify(execFile);

// --- exec : commande shell, sortie complète en mémoire ---
const { stdout } = await execAsync('node --version');
console.log('exec        :', stdout.trim());

// --- execFile : pas de shell => pas d'injection possible ---
const { stdout: gitLog } = await execFileAsync('git', ['log', '--oneline', '-3']).catch(() => ({ stdout: '(git indisponible)' }));
console.log('execFile git:\n' + gitLog.trim());

// --- spawn : sortie en stream, idéal pour les commandes longues ---
const enfant = spawn(process.execPath, ['-e', `
  for (let i = 1; i <= 3; i++) setTimeout(() => console.log('ligne ' + i), i * 100);
`]);
enfant.stdout.on('data', (chunk) => process.stdout.write(`spawn       : ${chunk}`));
enfant.stderr.on('data', (chunk) => process.stderr.write(chunk));
const [code] = await once(enfant, 'close');
console.log('spawn terminé avec le code', code);

// --- fork : un autre script Node avec un canal de messages (IPC) ---
const scriptEnfant = `
  process.on('message', (n) => {
    let somme = 0;
    for (let i = 1; i <= n; i++) somme += i;
    process.send({ n, somme });
    process.exit(0);
  });
`;
const { writeFile, rm, mkdir } = await import('node:fs/promises');
const dossierTmp = new URL('./tmp/', import.meta.url);
await mkdir(dossierTmp, { recursive: true });
const cheminEnfant = new URL('enfant.cjs', dossierTmp);
await writeFile(cheminEnfant, scriptEnfant);

const processusFils = fork(cheminEnfant);
processusFils.send(1_000_000);
const [message] = await once(processusFils, 'message');
console.log('fork        :', message);
await rm(cheminEnfant);

// ⚠ Injection de commande : JAMAIS ça avec une saisie utilisateur
//   exec(`ls ${saisieUtilisateur}`)   // saisie = "; rm -rf /"  💥
// ✅ À la place :
//   execFile('ls', [saisieUtilisateur])
