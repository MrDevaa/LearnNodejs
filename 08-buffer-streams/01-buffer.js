// Lancer : node 08-buffer-streams/01-buffer.js

// --- Créer des Buffers ---
const depuisTexte = Buffer.from('Héllo 👋', 'utf8');
const depuisTableau = Buffer.from([72, 105]); // codes ASCII de "Hi"
const vide = Buffer.alloc(8); // 8 octets à zéro

console.log(depuisTexte); // affiché en hexadécimal
console.log('Longueur en caractères :', 'Héllo 👋'.length);
console.log('Longueur en octets     :', depuisTexte.length); // é = 2 octets, 👋 = 4
console.log('Depuis tableau :', depuisTableau.toString());
console.log('Alloué :', vide);

// --- Conversions (encodages) ---
const msg = Buffer.from('Node.js');
console.log('hex    :', msg.toString('hex'));
console.log('base64 :', msg.toString('base64'));
console.log('base64url :', msg.toString('base64url'));
console.log('Retour depuis base64 :', Buffer.from('Tm9kZS5qcw==', 'base64').toString());

// --- Lire / écrire des octets ---
const buf = Buffer.alloc(4);
buf[0] = 0x4e; // N
buf.write('ode', 1);
console.log('Écrit octet par octet :', buf.toString());

// Entiers binaires (utile pour les protocoles réseau, formats de fichiers)
const nombre = Buffer.alloc(4);
nombre.writeUInt32BE(305419896); // 0x12345678 en big-endian
console.log('UInt32BE :', nombre, '->', nombre.readUInt32BE());

// --- Découper, concaténer, comparer ---
const a = Buffer.from('Bonjour ');
const b = Buffer.from('le monde');
const total = Buffer.concat([a, b]);
console.log('concat   :', total.toString());
console.log('subarray :', total.subarray(0, 7).toString()); // partage la mémoire !
console.log('equals   :', Buffer.from('x').equals(Buffer.from('x')));
console.log('includes :', total.includes('monde'));

// --- Lien avec les standards Web ---
console.log('Buffer est un Uint8Array :', total instanceof Uint8Array);
console.log('btoa/atob (globaux) :', btoa('Node'), atob(btoa('Node')));
