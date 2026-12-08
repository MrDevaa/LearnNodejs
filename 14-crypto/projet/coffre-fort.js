// PROJET 14 : Coffre-fort de mots de passe chiffré
//
// Toutes les entrées sont chiffrées en AES-256-GCM avec une clé dérivée (scrypt)
// d'un MOT DE PASSE MAÎTRE. Sans lui, le fichier coffre.json est illisible.
//
// Usage (le mot de passe maître est passé par variable d'environnement) :
//   PowerShell : $env:MAITRE="secret"; node 14-crypto/projet/coffre-fort.js ajouter github ana MonMdp
//   Bash       : MAITRE=secret node 14-crypto/projet/coffre-fort.js ajouter github ana MonMdp
//
// Commandes : ajouter <site> <identifiant> [motDePasse]   (généré si absent)
//             lire <site>
//             lister
//             supprimer <site>
//
// Notions : scrypt (dérivation de clé), AES-256-GCM, sel, IV, randomInt, fs, JSON

import crypto from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { styleText } from 'node:util';

const FICHIER = join(import.meta.dirname, 'coffre.json');

class CoffreFort {
  #cle;
  #donnees; // { sel, verif, entrees: { site: paquetChiffre } }

  static async ouvrir(motDePasseMaitre) {
    const coffre = new CoffreFort();
    try {
      coffre.#donnees = JSON.parse(await readFile(FICHIER, 'utf8'));
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
      // Premier lancement : création du coffre
      coffre.#donnees = { sel: crypto.randomBytes(16).toString('hex'), verif: null, entrees: {} };
    }
    coffre.#cle = crypto.scryptSync(motDePasseMaitre, Buffer.from(coffre.#donnees.sel, 'hex'), 32);

    // Vérifier le mot de passe maître en déchiffrant une valeur témoin
    if (coffre.#donnees.verif === null) {
      coffre.#donnees.verif = coffre.#chiffrer('coffre-ok');
    } else {
      try {
        coffre.#dechiffrer(coffre.#donnees.verif);
      } catch {
        throw new Error('Mot de passe maître incorrect');
      }
    }
    return coffre;
  }

  #chiffrer(texte) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.#cle, iv);
    const chiffre = Buffer.concat([cipher.update(texte, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), chiffre]).toString('base64');
  }

  #dechiffrer(paquet) {
    const buf = Buffer.from(paquet, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.#cle, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
  }

  ajouter(site, identifiant, motDePasse) {
    this.#donnees.entrees[site] = this.#chiffrer(JSON.stringify({ identifiant, motDePasse, le: new Date() }));
  }

  lire(site) {
    const paquet = this.#donnees.entrees[site];
    if (!paquet) throw new Error(`Aucune entrée pour "${site}"`);
    return JSON.parse(this.#dechiffrer(paquet));
  }

  supprimer(site) {
    if (!delete this.#donnees.entrees[site]) throw new Error(`Aucune entrée pour "${site}"`);
  }

  get sites() {
    return Object.keys(this.#donnees.entrees).toSorted();
  }

  async sauvegarder() {
    await writeFile(FICHIER, JSON.stringify(this.#donnees, null, 2));
  }
}

function genererMotDePasse(longueur = 20) {
  const jeu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*-_+=';
  return Array.from({ length: longueur }, () => jeu[crypto.randomInt(jeu.length)]).join('');
}

// ----- CLI -----
const [commande, site, identifiant, motDePasse] = process.argv.slice(2);
const maitre = process.env.MAITRE;

try {
  if (!maitre) throw new Error('Définis la variable d\'environnement MAITRE (mot de passe maître)');
  const coffre = await CoffreFort.ouvrir(maitre);

  switch (commande) {
    case 'ajouter': {
      if (!site || !identifiant) throw new Error('Usage : ajouter <site> <identifiant> [motDePasse]');
      const mdp = motDePasse ?? genererMotDePasse();
      coffre.ajouter(site, identifiant, mdp);
      await coffre.sauvegarder();
      console.log(styleText('green', `🔐 "${site}" enregistré`) + (motDePasse ? '' : ` (mot de passe généré : ${mdp})`));
      break;
    }
    case 'lire': {
      const e = coffre.lire(site);
      console.log(`🌐 ${site}\n👤 ${e.identifiant}\n🔑 ${styleText('yellow', e.motDePasse)}`);
      break;
    }
    case 'supprimer':
      coffre.supprimer(site);
      await coffre.sauvegarder();
      console.log(`🗑 "${site}" supprimé`);
      break;
    case 'lister':
    default:
      await coffre.sauvegarder();
      console.log(coffre.sites.length ? `Sites : ${coffre.sites.join(', ')}` : 'Coffre vide');
  }
} catch (err) {
  console.error(styleText('red', `❌ ${err.message}`));
  process.exitCode = 1;
}
