// Ce fichier tourne dans le NAVIGATEUR, pas dans Node.
let clics = 0;
document.getElementById('btn').addEventListener('click', () => {
  clics++;
  document.getElementById('compteur').textContent = `${clics} clic(s)`;
});
