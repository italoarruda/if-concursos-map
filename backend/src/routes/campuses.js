const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const CAMPUSES_FILE = path.join(__dirname, '../data/campuses.json');

let _cache = null;

function loadCampuses() {
  if (_cache) return _cache;
  if (!fs.existsSync(CAMPUSES_FILE)) return [];
  try {
    _cache = JSON.parse(fs.readFileSync(CAMPUSES_FILE, 'utf8'));
    return _cache;
  } catch {
    return [];
  }
}

// Invalidate cache when file changes
fs.watch(CAMPUSES_FILE, () => { _cache = null; }).on('error', () => {});

router.get('/', (req, res) => {
  const { instituto } = req.query;
  let data = loadCampuses();
  if (instituto) {
    data = data.filter(c => c.instituto === instituto.toUpperCase());
  }
  res.json({ data, total: data.length });
});

module.exports = router;
