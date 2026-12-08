// Exécuté dans le navigateur
const rep = await fetch('/api/info');
document.getElementById('info').textContent = (await rep.json()).message;
