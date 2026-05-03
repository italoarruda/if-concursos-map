/**
 * Geocodes campus cities via Nominatim (OpenStreetMap).
 * Run once: node scripts/geocodeCampuses.js
 * Output: src/data/campuses.json
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const INPUT = path.join(__dirname, '../src/data/campusesBase.json');
const OUTPUT = path.join(__dirname, '../src/data/campuses.json');

// Throttle: max 1 req/sec to respect Nominatim policy
const DELAY_MS = 1100;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Cache already geocoded cities to avoid duplicate requests
const cityCache = new Map();

async function geocodeCity(cidade, estado) {
  const key = `${cidade}-${estado}`;
  if (cityCache.has(key)) return cityCache.get(key);

  const queries = [
    `${cidade}, ${estado}, Brasil`,
    `${cidade}, Brasil`
  ];

  for (const q of queries) {
    try {
      const { data } = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: { q, format: 'json', limit: 1, countrycodes: 'br' },
        headers: { 'User-Agent': 'IF-Concursos-Map/1.0 (italoarrudapc@gmail.com)' },
        timeout: 10000
      });

      if (data && data.length > 0) {
        const result = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        cityCache.set(key, result);
        return result;
      }
    } catch (err) {
      console.error(`  Erro ao geocodificar "${q}": ${err.message}`);
    }
    await sleep(DELAY_MS);
  }

  console.warn(`  ⚠ Não encontrado: ${cidade} (${estado})`);
  cityCache.set(key, null);
  return null;
}

async function main() {
  const base = JSON.parse(fs.readFileSync(INPUT, 'utf8'));

  // Load existing output if available (resume support)
  let existing = [];
  const existingMap = new Map();
  if (fs.existsSync(OUTPUT)) {
    existing = JSON.parse(fs.readFileSync(OUTPUT, 'utf8'));
    existing.forEach(c => existingMap.set(c.id, c));
    console.log(`Carregados ${existing.length} campi já geocodificados.`);
  }

  const results = [];
  let newCount = 0;
  let skipCount = 0;

  for (let i = 0; i < base.length; i++) {
    const c = base[i];
    const id = `campus-${c.instituto.toLowerCase()}-${c.cidade.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}`;

    if (existingMap.has(id)) {
      results.push(existingMap.get(id));
      skipCount++;
      continue;
    }

    process.stdout.write(`[${i + 1}/${base.length}] Geocodificando ${c.nome} (${c.cidade}, ${c.estado})...`);
    await sleep(DELAY_MS);

    const coords = await geocodeCity(c.cidade, c.estado);

    if (coords) {
      const entry = { id, ...c, lat: coords.lat, lng: coords.lng };
      results.push(entry);
      newCount++;
      console.log(` ✓ (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
    } else {
      console.log(' ✗ sem coordenadas');
    }

    // Save progress every 20 items
    if ((i + 1) % 20 === 0) {
      fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2), 'utf8');
      console.log(`  → Progresso salvo (${results.length} campi)`);
    }
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n✅ Concluído: ${results.length} campi geocodificados (${newCount} novos, ${skipCount} reutilizados)`);
  console.log(`Arquivo salvo em: ${OUTPUT}`);
}

main().catch(err => { console.error(err); process.exit(1); });
