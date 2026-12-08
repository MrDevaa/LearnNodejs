// Lancer : node 15-workers-process/01-bloquer-event-loop.js
// Démonstration : un calcul lourd sur le thread principal bloque TOUT.

function fibonacci(n) {
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2); // volontairement lent
}

// Un "battement de cœur" toutes les 200 ms
const debut = Date.now();
const coeur = setInterval(() => {
  console.log(`💓 ${Date.now() - debut} ms`);
}, 200);

setTimeout(() => {
  console.log('\n🧮 Début du calcul lourd sur le thread principal...');
  const t = Date.now();
  const r = fibonacci(38);
  console.log(`🧮 fibonacci(38) = ${r} en ${Date.now() - t} ms`);
  console.log('⚠ Pendant ce temps, aucun battement : l\'event loop était bloquée !\n');
}, 500);

setTimeout(() => clearInterval(coeur), 3000);

// Solution : 02-worker-threads.js
