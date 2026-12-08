// Lancer : node 12-typescript-natif/01-types-base.ts

// --- Types primitifs ---
const nom: string = 'Ana';
const age: number = 30;
const actif: boolean = true;
const rien: null = null;
let peutEtre: string | undefined; // union

// L'inférence : pas besoin d'annoter quand c'est évident
const ville = 'Lyon'; // TypeScript sait que c'est un string

// --- Tableaux et tuples ---
const notes: number[] = [12, 15, 18];
const noms: Array<string> = ['a', 'b'];
const point: [number, number] = [10, 20]; // tuple : taille et types fixes

// --- Fonctions ---
function additionner(a: number, b: number): number {
  return a + b;
}

// Paramètre optionnel (?) et valeur par défaut
function saluer(nom: string, politesse: string = 'Bonjour', titre?: string): string {
  return `${politesse} ${titre ? titre + ' ' : ''}${nom}`;
}

const multiplier = (a: number, b: number): number => a * b;

// --- Types union et littéraux ---
type Statut = 'brouillon' | 'publie' | 'archive';
let statut: Statut = 'brouillon';
// statut = 'supprime'; // ❌ erreur dans l'éditeur

function afficherId(id: string | number): string {
  // "narrowing" : TypeScript affine le type selon le test
  if (typeof id === 'string') return id.toUpperCase();
  return id.toFixed(0);
}

// --- Remplacer les "enum" (non supportés en type stripping) ---
const Couleur = { Rouge: 'ROUGE', Vert: 'VERT', Bleu: 'BLEU' } as const;
type Couleur = (typeof Couleur)[keyof typeof Couleur]; // 'ROUGE' | 'VERT' | 'BLEU'
const fond: Couleur = Couleur.Vert;

// --- Objets ---
const utilisateur: { nom: string; age: number; email?: string } = { nom, age };

// --- unknown vs any ---
const donnees: unknown = JSON.parse('{"x": 1}'); // unknown oblige à vérifier
if (typeof donnees === 'object' && donnees !== null && 'x' in donnees) {
  console.log('x =', donnees.x);
}

console.log({ nom, age, actif, rien, peutEtre, ville, notes, noms, point, statut, fond, utilisateur });
console.log(additionner(2, 3), multiplier(4, 5));
console.log(saluer('Ana'), '|', saluer('Martin', 'Bonsoir', 'Dr'));
console.log(afficherId('abc'), afficherId(42.7));
