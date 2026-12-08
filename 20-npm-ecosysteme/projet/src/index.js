// Point d'entrée de la bibliothèque : import { saluer } from 'bonjour-cli';

const SALUTATIONS = {
  fr: 'Bonjour',
  en: 'Hello',
  es: 'Hola',
  de: 'Hallo',
  it: 'Ciao',
};

export const languesDisponibles = Object.keys(SALUTATIONS);

export function saluer(nom, langue = 'fr') {
  if (!nom?.trim()) throw new TypeError('Le nom est obligatoire');
  const salut = SALUTATIONS[langue];
  if (!salut) throw new RangeError(`Langue inconnue : ${langue} (disponibles : ${languesDisponibles.join(', ')})`);
  return `${salut} ${nom.trim()} !`;
}
