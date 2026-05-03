const { scrapeIFConcursos } = require('../scrapers/pciConcursos');
const { scrapeEstrategia } = require('../scrapers/estrategia');
const seedData = require('../data/seedData.json');
const ifCoords = require('../data/ifCoordinates.json');

let cache = null;
let lastUpdate = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Garante que todos os 37 IFs apareçam no mapa como "Sem concurso" se necessário
function fillMissingIFs(concursos) {
  const covered = new Set(concursos.map(c => c.instituto));
  const extras = [];

  for (const if_ of ifCoords.institutos) {
    if (!covered.has(if_.sigla)) {
      extras.push({
        id: `sem-concurso-${if_.sigla.toLowerCase()}`,
        instituto: if_.sigla,
        nomeCompleto: if_.nome,
        estado: if_.estado,
        cidade: if_.cidade,
        lat: if_.lat,
        lng: if_.lng,
        cargo: 'Professor do Ensino Básico, Técnico e Tecnológico',
        vagas: null,
        salario: null,
        nivel: 'Superior',
        status: 'Sem concurso',
        dataInicio: null,
        dataFim: null,
        dataHomologacao: null,
        linkEdital: `https://www.${if_.sigla.toLowerCase().replace('ifsertao', 'ifsertao-pe')}.edu.br`,
        banca: null,
        areas: [],
        regime: 'Dedicação Exclusiva'
      });
    }
  }

  return [...concursos, ...extras];
}

function deduplicateByInstituto(data) {
  // Priority order: abertas > breve > encerradas > concluído > sem concurso
  const priority = {
    'Inscrições abertas': 0,
    'Edital em breve': 1,
    'Inscrições encerradas': 2,
    'Concluído': 3,
    'Sem concurso': 4
  };

  const best = new Map();
  for (const item of data) {
    const existing = best.get(item.instituto);
    if (!existing || (priority[item.status] ?? 5) < (priority[existing.status] ?? 5)) {
      best.set(item.instituto, item);
    }
  }
  return Array.from(best.values());
}

async function fetchLiveData() {
  const [pciResult, estResult] = await Promise.allSettled([
    scrapeIFConcursos(),
    scrapeEstrategia()
  ]);

  return [
    ...(pciResult.status === 'fulfilled' ? pciResult.value : []),
    ...(estResult.status === 'fulfilled' ? estResult.value : [])
  ];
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
    const merged = deduplicateByInstituto([...live, ...seedData]);
    const complete = fillMissingIFs(merged);
    cache = complete;
    lastUpdate = Date.now();
    console.log(`[Cache] ${complete.length} IFs no mapa (${live.length} ao vivo, ${seedData.length} seed, ${complete.length - merged.length} sem concurso)`);
    return cache;
  } catch (err) {
    console.error('[Service] Erro no refresh:', err.message);
    if (!cache) {
      const base = deduplicateByInstituto(seedData);
      cache = fillMissingIFs(base);
      lastUpdate = Date.now();
    }
    return cache;
  }
}

function getLastUpdate() {
  return lastUpdate ? new Date(lastUpdate).toISOString() : null;
}

getConcursos().catch(console.error);

module.exports = { getConcursos, refreshConcursos, getLastUpdate };
