const axios = require('axios');
const cheerio = require('cheerio');
const ifCoords = require('../data/ifCoordinates.json');

const IF_KEYWORDS = [
  'Instituto Federal', 'IFSP', 'IFRN', 'IFCE', 'IFBA', 'IFMG', 'IFPB',
  'IFPE', 'IFPR', 'IFRS', 'IFSC', 'IFG', 'IFPA', 'IFTO', 'IFAM'
];

function findInstitutoCoords(nome) {
  const upper = nome.toUpperCase();
  return ifCoords.institutos.find(i =>
    upper.includes(i.sigla) || upper.includes(i.nome.toUpperCase())
  ) || null;
}

async function scrapeEstrategia() {
  const results = [];

  try {
    const { data } = await axios.get('https://www.estrategiaconcursos.com.br/blog/concursos-abertos/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      timeout: 15000
    });

    const $ = cheerio.load(data);

    $('article, .concurso-card, .entry-content li, h3, h4').each((_, el) => {
      const text = $(el).text().trim();
      const isIF = IF_KEYWORDS.some(k => text.toUpperCase().includes(k));
      if (!isIF) return;

      const linkEl = $(el).find('a').first();
      const href = linkEl.attr('href') || '';
      const coords = findInstitutoCoords(text);
      if (!coords) return;

      results.push({
        id: `est-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        instituto: coords.sigla,
        nomeCompleto: coords.nome,
        estado: coords.estado,
        cidade: coords.cidade,
        lat: coords.lat,
        lng: coords.lng,
        cargo: 'Professor do Ensino Básico, Técnico e Tecnológico',
        vagas: null,
        salario: 'R$ 4.556,92 - R$ 9.616,18',
        nivel: 'Superior',
        status: 'Inscrições abertas',
        dataFim: null,
        linkEdital: href || `https://www.${coords.sigla.toLowerCase()}.edu.br/concursos`,
        banca: null,
        areas: [],
        regime: 'Dedicação Exclusiva',
        fonte: 'Estratégia Concursos'
      });
    });
  } catch (err) {
    console.error('[Estratégia Scraper] Erro:', err.message);
  }

  return results;
}

module.exports = { scrapeEstrategia };
