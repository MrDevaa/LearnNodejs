// Lancer : node 12-typescript-natif/02-interfaces-generiques.ts

// --- Interfaces : décrire la forme d'un objet ---
interface Utilisateur {
  readonly id: number; // non modifiable
  nom: string;
  email: string;
  roles: Role[];
  dateNaissance?: Date; // optionnel
}

type Role = 'admin' | 'editeur' | 'lecteur';

// Héritage d'interface
interface Admin extends Utilisateur {
  permissions: string[];
}

const ana: Admin = {
  id: 1,
  nom: 'Ana',
  email: 'ana@ex.com',
  roles: ['admin'],
  permissions: ['tout'],
};
// ana.id = 2; // ❌ readonly

// --- Types utilitaires intégrés ---
type UtilisateurPublic = Omit<Utilisateur, 'email'>;
type CreationUtilisateur = Partial<Utilisateur>; // tout optionnel
type Apercu = Pick<Utilisateur, 'id' | 'nom'>;
const apercu: Apercu = { id: 1, nom: 'Ana' };
const parRole: Record<Role, number> = { admin: 1, editeur: 3, lecteur: 10 };

// --- Génériques : une fonction/un type paramétré par un autre type ---
function premier<T>(liste: T[]): T | undefined {
  return liste[0];
}
const n = premier([1, 2, 3]); // T = number
const s = premier(['a', 'b']); // T = string

interface ReponseApi<T> {
  succes: boolean;
  donnees: T;
  erreur?: string;
}

function ok<T>(donnees: T): ReponseApi<T> {
  return { succes: true, donnees };
}
const reponse: ReponseApi<Apercu[]> = ok([apercu]);

// Contrainte sur un générique (comme <T extends Comparable<T>>)
function plusLong<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

// --- Type guard : fonction qui vérifie un type à l'exécution ---
function estAdmin(u: Utilisateur | Admin): u is Admin {
  return 'permissions' in u;
}

// --- Union discriminée (très utilisée) ---
type Forme =
  | { type: 'cercle'; rayon: number }
  | { type: 'rectangle'; largeur: number; hauteur: number };

function aire(f: Forme): number {
  switch (f.type) {
    case 'cercle': return Math.PI * f.rayon ** 2;
    case 'rectangle': return f.largeur * f.hauteur;
  }
}

console.log('premier :', n, s);
console.log('réponse :', reponse);
console.log('plusLong :', plusLong('node', 'deno'), plusLong([1, 2, 3], [1]));
console.log('estAdmin(ana) :', estAdmin(ana));
console.log('aires :', aire({ type: 'cercle', rayon: 1 }).toFixed(2), aire({ type: 'rectangle', largeur: 2, hauteur: 3 }));
console.log('parRole :', parRole);
const publicAna: UtilisateurPublic = { id: 1, nom: 'Ana', roles: ['admin'] };
const brouillon: CreationUtilisateur = { nom: 'Bob' };
console.log(publicAna, brouillon);
