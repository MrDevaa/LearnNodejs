// Lancer : node 18-design-patterns/02-factory.js
// FACTORY : centraliser la création d'objets. Le code client demande "un exporteur PDF"
// sans connaître la classe concrète ni comment la construire.

class ExporteurJson {
  exporter(donnees) { return JSON.stringify(donnees, null, 2); }
}

class ExporteurCsv {
  #separateur;
  constructor(separateur = ';') { this.#separateur = separateur; }
  exporter(donnees) {
    const entetes = Object.keys(donnees[0]);
    return [entetes, ...donnees.map((d) => entetes.map((e) => d[e]))].map((l) => l.join(this.#separateur)).join('\n');
  }
}

class ExporteurMarkdown {
  exporter(donnees) {
    const entetes = Object.keys(donnees[0]);
    return [
      `| ${entetes.join(' | ')} |`,
      `|${entetes.map(() => '---').join('|')}|`,
      ...donnees.map((d) => `| ${entetes.map((e) => d[e]).join(' | ')} |`),
    ].join('\n');
  }
}

// --- 1) Factory simple (méthode statique) ---
class ExporteurFactory {
  static creer(format) {
    switch (format) {
      case 'json': return new ExporteurJson();
      case 'csv': return new ExporteurCsv(';');
      case 'csv-virgule': return new ExporteurCsv(',');
      case 'md': return new ExporteurMarkdown();
      default: throw new Error(`Format non supporté : ${format}`);
    }
  }
}

const donnees = [{ nom: 'Ana', langage: 'JS' }, { nom: 'Bob', langage: 'TS' }];
for (const format of ['json', 'csv', 'md']) {
  console.log(`--- ${format} ---\n${ExporteurFactory.creer(format).exporter(donnees)}\n`);
}

// --- 2) Factory "registry" : extensible sans modifier la factory (principe ouvert/fermé) ---
class Registre {
  #createurs = new Map();
  enregistrer(nom, createur) {
    this.#createurs.set(nom, createur);
    return this;
  }
  creer(nom, ...args) {
    const createur = this.#createurs.get(nom);
    if (!createur) throw new Error(`"${nom}" inconnu. Disponibles : ${[...this.#createurs.keys()].join(', ')}`);
    return createur(...args);
  }
}

const exporteurs = new Registre()
  .enregistrer('json', () => new ExporteurJson())
  .enregistrer('csv', (sep) => new ExporteurCsv(sep));

// Un "plugin" ajoute son format sans toucher au code existant
exporteurs.enregistrer('html', () => ({
  exporter: (d) => `<ul>${d.map((x) => `<li>${x.nom}</li>`).join('')}</ul>`,
}));

console.log('Registry html :', exporteurs.creer('html').exporter(donnees));
console.log('Registry csv  :', exporteurs.creer('csv', '|').exporter(donnees).replace('\n', ' / '));
try {
  exporteurs.creer('pdf');
} catch (err) {
  console.log('❌', err.message);
}
