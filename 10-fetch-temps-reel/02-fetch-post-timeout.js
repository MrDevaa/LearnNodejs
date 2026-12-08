// Lancer : node 10-fetch-temps-reel/02-fetch-post-timeout.js

// --- Un client d'API réutilisable (comme un mini axios) ---
class ClientApi {
  constructor(baseUrl, { timeout = 5000, enTetes = {} } = {}) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
    this.enTetes = enTetes;
  }

  async requete(methode, chemin, corps) {
    const reponse = await fetch(`${this.baseUrl}${chemin}`, {
      method: methode,
      headers: { 'Content-Type': 'application/json', ...this.enTetes },
      body: corps ? JSON.stringify(corps) : undefined,
      signal: AbortSignal.timeout(this.timeout), // timeout automatique
    });
    if (!reponse.ok) {
      throw new Error(`${methode} ${chemin} -> HTTP ${reponse.status}`);
    }
    return reponse.status === 204 ? null : reponse.json();
  }

  get(chemin) { return this.requete('GET', chemin); }
  post(chemin, corps) { return this.requete('POST', chemin, corps); }
  put(chemin, corps) { return this.requete('PUT', chemin, corps); }
  delete(chemin) { return this.requete('DELETE', chemin); }
}

const api = new ClientApi('https://jsonplaceholder.typicode.com', {
  enTetes: { Authorization: 'Bearer faux-jeton' },
});

// --- POST JSON ---
const cree = await api.post('/posts', { title: 'Mon article', body: 'Contenu', userId: 1 });
console.log('Créé :', cree);

// --- PUT et DELETE ---
console.log('Modifié :', await api.put('/posts/1', { id: 1, title: 'Nouveau titre', body: '…', userId: 1 }));
await api.delete('/posts/1');
console.log('Supprimé ✅');

// --- Timeout ---
const lent = new ClientApi('https://httpbin.org', { timeout: 500 });
try {
  await lent.get('/delay/3'); // le serveur répond après 3 s
} catch (err) {
  console.log('Timeout attendu :', err.name); // TimeoutError
}

// --- Retry avec backoff ---
async function avecRetry(fn, essais = 3) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === essais) throw err;
      console.log(`  essai ${i} échoué (${err.message}), nouvel essai...`);
      await new Promise((r) => setTimeout(r, 200 * i));
    }
  }
}
await avecRetry(() => api.get('/route-qui-nexiste-pas')).catch((e) => console.log('Abandon :', e.message));

// --- Envoyer un formulaire (multipart) ---
const formulaire = new FormData();
formulaire.append('nom', 'Ana');
formulaire.append('fichier', new Blob(['contenu du fichier'], { type: 'text/plain' }), 'note.txt');
const rep = await fetch('https://httpbin.org/post', { method: 'POST', body: formulaire }).catch(() => null);
if (rep?.ok) console.log('FormData envoyé, fichiers reçus :', Object.keys((await rep.json()).files));
