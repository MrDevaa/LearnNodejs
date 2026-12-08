// Lancer : node 06-events/01-event-emitter.js

import { EventEmitter } from 'node:events';

const radio = new EventEmitter();

// on : écoute chaque émission
function auditeur1(titre) {
  console.log(`🎧 Auditeur 1 écoute : ${titre}`);
}
radio.on('chanson', auditeur1);
radio.on('chanson', (titre, artiste) => console.log(`🎧 Auditeur 2 : ${titre} de ${artiste}`));

// once : écoute une seule fois
radio.once('pub', () => console.log('📢 Première pub (vue une seule fois)'));

radio.emit('chanson', 'Bohemian Rhapsody', 'Queen');
radio.emit('pub');
radio.emit('pub'); // personne n'écoute plus -> rien ne se passe

// off : se désabonner
radio.off('chanson', auditeur1);
console.log('Écouteurs restants sur "chanson" :', radio.listenerCount('chanson'));
radio.emit('chanson', 'Imagine', 'John Lennon');

// emit est SYNCHRONE : les écouteurs s'exécutent avant la ligne suivante
console.log('--- Ordre d\'exécution ---');
radio.on('test', () => console.log('2. écouteur'));
console.log('1. avant emit');
radio.emit('test');
console.log('3. après emit');

// L'événement "error" : TOUJOURS l'écouter
radio.on('error', (err) => console.error('❌ Erreur gérée :', err.message));
radio.emit('error', new Error('Signal perdu'));

// emit renvoie true s'il y avait au moins un écouteur
console.log('emit("inconnu") ->', radio.emit('inconnu'));
console.log('Événements écoutés :', radio.eventNames());
