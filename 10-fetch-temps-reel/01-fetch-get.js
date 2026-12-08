// Lancer : node 10-fetch-temps-reel/01-fetch-get.js
// API de test gratuite : https://jsonplaceholder.typicode.com

const API = 'https://jsonplaceholder.typicode.com';

// --- GET simple ---
const reponse = await fetch(`${API}/users/1`);
console.log('Statut :', reponse.status, reponse.statusText);
console.log('Content-Type :', reponse.headers.get('content-type'));
const utilisateur = await reponse.json();
console.log('Utilisateur :', utilisateur.name, '-', utilisateur.email);

// --- Paramètres de requête ---
const url = new URL(`${API}/posts`);
url.searchParams.set('userId', '1');
url.searchParams.set('_limit', '3');
const posts = await (await fetch(url)).json();
console.log(`\n${posts.length} articles :`, posts.map((p) => p.title));

// --- ⚠ fetch ne rejette PAS sur une erreur HTTP ---
const introuvable = await fetch(`${API}/users/9999`);
console.log('\n/users/9999 -> ok ?', introuvable.ok, '| statut :', introuvable.status);

// Une fonction utilitaire qui lève une erreur si le statut n'est pas 2xx
async function getJson(chemin) {
  const rep = await fetch(`${API}${chemin}`);
  if (!rep.ok) throw new Error(`HTTP ${rep.status} sur ${chemin}`);
  return rep.json();
}

try {
  await getJson('/users/9999');
} catch (err) {
  console.log('Erreur levée :', err.message);
}

// --- Plusieurs requêtes en parallèle ---
console.time('3 requêtes en parallèle');
const [u, todos, albums] = await Promise.all([
  getJson('/users/2'),
  getJson('/todos?userId=2'),
  getJson('/albums?userId=2'),
]);
console.timeEnd('3 requêtes en parallèle');
const faits = todos.filter((t) => t.completed).length;
console.log(`${u.name} : ${faits}/${todos.length} tâches faites, ${albums.length} albums`);
