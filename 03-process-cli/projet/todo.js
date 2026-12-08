#!/usr/bin/env node
// PROJET 03 : Todo-list en ligne de commande
//
// Usage :
//   node 03-process-cli/projet/todo.js add "Apprendre les streams"
//   node 03-process-cli/projet/todo.js list
//   node 03-process-cli/projet/todo.js done 1
//   node 03-process-cli/projet/todo.js remove 1
//   node 03-process-cli/projet/todo.js list --toutes
//
// Notions : parseArgs, fs/promises, JSON, codes de sortie, styleText

import { parseArgs, styleText } from 'node:util';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FICHIER = join(import.meta.dirname, 'todos.json');

async function charger() {
  try {
    return JSON.parse(await readFile(FICHIER, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return []; // fichier pas encore créé
    throw err;
  }
}

async function sauvegarder(todos) {
  await writeFile(FICHIER, JSON.stringify(todos, null, 2));
}

const commandes = {
  async add([texte]) {
    if (!texte) throw new Error('Texte manquant : todo add "ma tâche"');
    const todos = await charger();
    const id = Math.max(0, ...todos.map((t) => t.id)) + 1;
    todos.push({ id, texte, fait: false, creeLe: new Date().toISOString() });
    await sauvegarder(todos);
    console.log(styleText('green', `✔ Tâche #${id} ajoutée`));
  },

  async list(_args, options) {
    const todos = await charger();
    const affichees = options.toutes ? todos : todos.filter((t) => !t.fait);
    if (affichees.length === 0) return console.log('Aucune tâche 🎉');
    for (const t of affichees) {
      const case_ = t.fait ? styleText('green', '[x]') : '[ ]';
      const texte = t.fait ? styleText('strikethrough', t.texte) : t.texte;
      console.log(`${case_} #${t.id} ${texte}`);
    }
  },

  async done([id]) {
    const todos = await charger();
    const todo = todos.find((t) => t.id === Number(id));
    if (!todo) throw new Error(`Tâche #${id} introuvable`);
    todo.fait = true;
    await sauvegarder(todos);
    console.log(styleText('green', `✔ Tâche #${id} terminée`));
  },

  async remove([id]) {
    const todos = await charger();
    const restantes = todos.filter((t) => t.id !== Number(id));
    if (restantes.length === todos.length) throw new Error(`Tâche #${id} introuvable`);
    await sauvegarder(restantes);
    console.log(styleText('yellow', `🗑 Tâche #${id} supprimée`));
  },
};

const { values, positionals } = parseArgs({
  options: { toutes: { type: 'boolean', short: 't', default: false } },
  allowPositionals: true,
});
const [nomCommande = 'list', ...args] = positionals;

const commande = commandes[nomCommande];
if (!commande) {
  console.error(styleText('red', `Commande inconnue : ${nomCommande}`));
  console.error(`Commandes : ${Object.keys(commandes).join(', ')}`);
  process.exitCode = 1;
} else {
  try {
    await commande(args, values);
  } catch (err) {
    console.error(styleText('red', `Erreur : ${err.message}`));
    process.exitCode = 1;
  }
}
