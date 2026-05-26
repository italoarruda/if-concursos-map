const express = require('express');
const cors = require('cors');
const path = require('path');
const concursosRouter = require('./routes/concursos');
const campusesRouter = require('./routes/campuses');
const { startScheduler, runDailyCheck } = require('./services/schedulerService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, '../../frontend/public')));

// API routes
app.use('/api/concursos', concursosRouter);
app.use('/api/campuses', campusesRouter);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Manual trigger for daily check (useful for testing)
app.post('/api/admin/check-now', async (req, res) => {
  try {
    await runDailyCheck();
    res.json({ ok: true, message: 'Verificação executada' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/public/index.html'));
});

app.listen(PORT, () => {
  console.log(`IF Concursos Map rodando em http://localhost:${PORT}`);
  startScheduler();
});

module.exports = app;
