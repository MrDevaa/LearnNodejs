// PROJET 10 : Météo en ligne de commande
//
// Usage :
//   node 10-fetch-temps-reel/projet/meteo.js Paris
//   node 10-fetch-temps-reel/projet/meteo.js "New York" --jours 5
//
// API utilisée : Open-Meteo (gratuite, sans clé) https://open-meteo.com
// Notions : fetch, URLSearchParams, gestion d'erreurs, timeout, Intl, parseArgs, styleText

import { parseArgs, styleText } from 'node:util';

const CODES_METEO = {
  0: ['☀️', 'Ciel dégagé'], 1: ['🌤', 'Peu nuageux'], 2: ['⛅', 'Partiellement nuageux'],
  3: ['☁️', 'Couvert'], 45: ['🌫', 'Brouillard'], 48: ['🌫', 'Brouillard givrant'],
  51: ['🌦', 'Bruine légère'], 53: ['🌦', 'Bruine'], 55: ['🌧', 'Bruine forte'],
  61: ['🌧', 'Pluie faible'], 63: ['🌧', 'Pluie'], 65: ['🌧', 'Pluie forte'],
  71: ['🌨', 'Neige faible'], 73: ['🌨', 'Neige'], 75: ['❄️', 'Neige forte'],
  80: ['🌦', 'Averses'], 81: ['🌧', 'Averses'], 82: ['⛈', 'Averses violentes'],
  95: ['⛈', 'Orage'], 96: ['⛈', 'Orage avec grêle'], 99: ['⛈', 'Orage violent'],
};
const decrire = (code) => CODES_METEO[code] ?? ['❔', `Code ${code}`];

async function getJson(url) {
  const reponse = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!reponse.ok) throw new Error(`L'API a répondu ${reponse.status}`);
  return reponse.json();
}

async function trouverVille(nom) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({ name: nom, count: '1', language: 'fr' });
  const { results } = await getJson(url);
  if (!results?.length) throw new Error(`Ville "${nom}" introuvable`);
  return results[0];
}

async function previsions({ latitude, longitude, timezone }, jours) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude, longitude, timezone,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: String(jours),
  });
  return getJson(url);
}

const { values, positionals } = parseArgs({
  options: { jours: { type: 'string', short: 'j', default: '3' } },
  allowPositionals: true,
});
const nomVille = positionals.join(' ') || 'Paris';
const jours = Math.min(16, Math.max(1, Number(values.jours) || 3));

try {
  const ville = await trouverVille(nomVille);
  const { current: c, daily: d } = await previsions(ville, jours);
  const [icone, texte] = decrire(c.weather_code);

  console.log(styleText('bold', `\n📍 ${ville.name}, ${ville.country}`));
  console.log(`${icone}  ${texte}`);
  console.log(`🌡  ${styleText('cyan', `${c.temperature_2m} °C`)} (ressenti ${c.apparent_temperature} °C)`);
  console.log(`💧 Humidité ${c.relative_humidity_2m} %   💨 Vent ${c.wind_speed_10m} km/h\n`);

  const formatJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
  console.log(styleText('bold', 'Prévisions :'));
  d.time.forEach((date, i) => {
    const [ic, desc] = decrire(d.weather_code[i]);
    console.log(
      `  ${formatJour.format(new Date(date)).padEnd(20)} ${ic}  ` +
      `${styleText('blue', `${d.temperature_2m_min[i]}°`)} / ${styleText('red', `${d.temperature_2m_max[i]}°`)}  ` +
      `☔ ${d.precipitation_probability_max[i] ?? '?'} %  ${desc}`,
    );
  });
} catch (err) {
  const message = err.name === 'TimeoutError' ? 'Le service météo ne répond pas' : err.message;
  console.error(styleText('red', `❌ ${message}`));
  process.exitCode = 1;
}
