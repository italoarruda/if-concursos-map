const express = require('express');
const cors = require('cors');
const path = require('path');
const concursosRouter = require('./routes/concursos');
const campusesRouter = require('./routes/campuses');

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

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/public/index.html'));
});

app.listen(PORT, () => {
  console.log(`IF Concursos Map rodando em http://localhost:${PORT}`);
});

module.exports = app;
