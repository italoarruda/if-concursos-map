const express = require('express');
const router = express.Router();
const { getConcursos, refreshConcursos, getLastUpdate } = require('../services/concursosService');

router.get('/', async (req, res) => {
  try {
    const { status, estado } = req.query;
    let data = await getConcursos();

    if (status) {
      const statuses = status.split(',').map(s => s.trim());
      data = data.filter(c => statuses.includes(c.status));
    }
    if (estado) {
      data = data.filter(c => c.estado === estado.toUpperCase());
    }

    res.json({ data, lastUpdate: getLastUpdate(), total: data.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar concursos' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const data = await refreshConcursos();
    res.json({ message: 'Dados atualizados', total: data.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar concursos' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const data = await getConcursos();
    const stats = {
      total: data.length,
      abertas: data.filter(c => c.status === 'Inscrições abertas').length,
      emBreve: data.filter(c => c.status === 'Edital em breve').length,
      encerradas: data.filter(c => c.status === 'Inscrições encerradas').length,
      porEstado: data.reduce((acc, c) => {
        acc[c.estado] = (acc[c.estado] || 0) + 1;
        return acc;
      }, {})
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

module.exports = router;
