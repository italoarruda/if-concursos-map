const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { refreshConcursos } = require('./concursosService');
const { sendAlert } = require('./alertService');

const STATE_FILE = path.join(__dirname, '../data/lastKnown.json');

function loadLastKnown() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    }
  } catch { /* ignore */ }
  return {};
}

function saveLastKnown(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

// Returns IFs that just changed TO "Inscrições abertas"
function detectNewAbertas(current, lastKnown) {
  return current.filter(c =>
    c.status === 'Inscrições abertas' &&
    lastKnown[c.instituto] !== 'Inscrições abertas'
  );
}

async function runDailyCheck() {
  console.log(`[Scheduler] Iniciando verificação diária: ${new Date().toISOString()}`);

  let concursos;
  try {
    concursos = await refreshConcursos();
  } catch (err) {
    console.error('[Scheduler] Falha ao atualizar dados:', err.message);
    return;
  }

  const lastKnown = loadLastKnown();
  const allAbertas = concursos.filter(c => c.status === 'Inscrições abertas');
  const newAbertas = detectNewAbertas(concursos, lastKnown);

  // Save current state regardless of whether alerts are enabled
  const newState = {};
  concursos.forEach(c => { newState[c.instituto] = c.status; });
  saveLastKnown(newState);

  console.log(`[Scheduler] ${allAbertas.length} abertas, ${newAbertas.length} novas`);

  if (!process.env.SMTP_HOST || !process.env.ALERT_EMAIL_TO) {
    console.log('[Scheduler] E-mail não configurado (SMTP_HOST / ALERT_EMAIL_TO ausentes). Pulando envio.');
    return;
  }

  // Send alert if there are new abertas OR force a daily digest on Mondays
  const isMonday = new Date().getDay() === 1;
  if (newAbertas.length > 0 || (isMonday && allAbertas.length > 0)) {
    try {
      await sendAlert({ newAbertas, allAbertas });
    } catch (err) {
      console.error('[Scheduler] Falha ao enviar e-mail:', err.message);
    }
  } else {
    console.log('[Scheduler] Nenhum concurso novo. E-mail não enviado.');
  }
}

function startScheduler() {
  const schedule = process.env.CRON_SCHEDULE || '0 8 * * *'; // 08:00 BRT daily

  if (!cron.validate(schedule)) {
    console.error(`[Scheduler] Cron inválido: "${schedule}". Usando padrão "0 8 * * *".`);
  }

  cron.schedule(schedule, runDailyCheck, { timezone: 'America/Sao_Paulo' });
  console.log(`[Scheduler] Agendado: "${schedule}" (America/Sao_Paulo)`);
}

module.exports = { startScheduler, runDailyCheck };
