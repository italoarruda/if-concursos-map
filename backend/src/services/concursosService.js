const { scrapeIFConcursos } = require('../scrapers/pciConcursos');
const { scrapeEstrategia } = require('../scrapers/estrategia');
const seedData = require('../data/seedData.json');

let cache = null;
let lastUpdate = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function deduplicateByInstituto(data) {
  const seen = new Map();
  for (const item of data) {
    const key = `${item.instituto}-${item.status}`;
    if (!seen.has(key)) {
      seen.set(key, item);
    }
  }
  return Array.from(seen.values());
}

async function fetchLiveData() {
  const [pciData, estrategiaData] = await Promise.allSettled([
    scrapeIFConcursos(),
    scrapeEstrategia()
  ]);

  const live = [
    ...(pciData.status === 'fulfilled' ? pciData.value : []),
    ...(estrategiaData.status === 'fulfilled' ? estrategiaData.value : [])
  ];

  return live;
}

async function getConcursos() {
  if (cache && lastUpdate && (Date.now() - lastUpdate) < CACHE_TTL_MS) {
    return cache;
  }
  return refreshConcursos();
}

async function refreshConcursos() {
  try {
    const live = await fetchLiveData();
    // merge live + seed, dedup by instituto+status, prefer live data
    const merged = deduplicateByInstituto([...live, ...seedData]);
    cache = merged;
    lastUpdate = Date.now();
    console.log(`[Cache] Atualizado: ${merged.length} concursos (${live.length} ao vivo + seed)`);
    return cache;
  } catch (err) {
    console.error('[Service] Erro no refresh:', err.message);
    if (!cache) {
      cache = seedData;
      lastUpdate = Date.now();
    }
    return cache;
  }
}

function getLastUpdate() {
  return lastUpdate ? new Date(lastUpdate).toISOString() : null;
}

// Warm cache on startup
getConcursos().catch(console.error);

module.exports = { getConcursos, refreshConcursos, getLastUpdate };
