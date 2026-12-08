// PROJET 05 : Générateur de rapport système en Markdown
// Lancer : node 05-path-url-os/projet/rapport-systeme.js
// Produit : 05-path-url-os/projet/tmp/rapport-<date>.md
//
// Notions : os, path, fs, URL, formatage de dates et de nombres (Intl)

import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const formatOctets = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 2 })
    .format(n / 1024 ** 3);

const maintenant = new Date();
const memUtilisee = os.totalmem() - os.freemem();
const pourcentage = ((memUtilisee / os.totalmem()) * 100).toFixed(1);
const cpus = os.cpus();

const rapport = `# Rapport système

Généré le **${maintenant.toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}**

## Machine

| Élément | Valeur |
|---------|--------|
| Nom | ${os.hostname()} |
| Système | ${os.version()} (${os.platform()} / ${os.arch()}) |
| Utilisateur | ${os.userInfo().username} |
| Allumée depuis | ${(os.uptime() / 3600).toFixed(1)} h |

## Processeur

- Modèle : ${cpus[0]?.model ?? 'inconnu'}
- Cœurs logiques : ${cpus.length}

## Mémoire

- Totale : ${formatOctets(os.totalmem())}
- Utilisée : ${formatOctets(memUtilisee)} (${pourcentage} %)
- \`${'█'.repeat(Math.round(pourcentage / 5)).padEnd(20, '░')}\`

## Node.js

- Version : ${process.version}
- V8 : ${process.versions.v8}
- Exécutable : \`${process.execPath}\`
`;

const dossier = path.join(import.meta.dirname, 'tmp');
await fs.mkdir(dossier, { recursive: true });
const nomFichier = `rapport-${maintenant.toISOString().slice(0, 10)}.md`;
const chemin = path.join(dossier, nomFichier);
await fs.writeFile(chemin, rapport);

console.log(rapport);
console.log(`✅ Rapport enregistré : ${pathToFileURL(chemin).href}`);
