const axios = require('axios');
const cheerio = require('cheerio');
const ifCoords = require('../data/ifCoordinates.json');

const IF_KEYWORDS = [
  'Instituto Federal', 'IF Federal', 'IFSP', 'IFRN', 'IFCE', 'IFBA', 'IFMG',
  'IFPB', 'IFPE', 'IFPR', 'IFRS', 'IFSC', 'IFG', 'IFPA', 'IFTO', 'IFAM',
  'IFAL', 'IFAC', 'IFAP', 'IFES', 'IFF', 'IFFARROUPILHA', 'IFGOIANO',
  'IFMA', 'IFMS', 'IFMT', 'IFNMG', 'IFRJ', 'IFRO', 'IFRR', 'IFSERTAO',
  'IFSUDESTEMG', 'IFSUL', 'IFSULDEMINAS', 'IFTM', 'IFB', 'IFBAIANO', 'IFC'
];

function findInstitutoCoords(nomeInstituto) {
  const upper = nomeInstituto.toUpperCase();
  const match = ifCoords.institutos.find(i =>
    upper.includes(i.sigla) || upper.includes(i.nome.toUpperCase())
  );
  return match || null;
}

function parseStatus(text) {
  const t = text.toLowerCase();
  if (t.includes('aberta') || t.includes('aberto') || t.includes('inscrições abertas')) {
    return 'Inscrições abertas';
  }
  if (t.includes('breve') || t.includes('previsto') || t.includes('edital')) {
    return 'Edital em breve';
  }
  return 'Inscrições encerradas';
}

async function scrapeIFConcursos() {
  const results = [];

  try {
    const { data } = await axios.get('https://www.pciconcursos.com.br/concursos/professor/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 15000
    });

    const $ = cheerio.load(data);

    $('a').each((_, el) => {
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();

      const isIF = IF_KEYWORDS.some(k => text.toUpperCase().includes(k));
      if (!isIF || !href.includes('/concursos/')) return;

      const coords = findInstitutoCoords(text);
      if (!coords) return;

      const parentText = $(el).parent().text();
      const vagasMatch = parentText.match(/(\d+)\s*vaga/i);
      const salarioMatch = parentText.match(/R\$\s*[\d.,]+/);

      results.push({
        id: `pci-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        instituto: coords.sigla,
        nomeCompleto: coords.nome,
        estado: coords.estado,
        cidade: coords.cidade,
        lat: coords.lat,
        lng: coords.lng,
        cargo: 'Professor do Ensino Básico, Técnico e Tecnológico',
        vagas: vagasMatch ? parseInt(vagasMatch[1]) : null,
        salario: salarioMatch ? salarioMatch[0] : 'R$ 4.556,92 - R$ 9.616,18',
        nivel: 'Superior',
        status: parseStatus(parentText),
        dataFim: null,
        linkEdital: `https://www.pciconcursos.com.br${href}`,
        banca: null,
        areas: [],
        regime: 'Dedicação Exclusiva',
        fonte: 'PCI Concursos'
      });
    });
  } catch (err) {
    console.error('[PCI Scraper] Erro:', err.message);
  }

  return results;
}

module.exports = { scrapeIFConcursos };
