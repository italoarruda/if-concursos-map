const nodemailer = require('nodemailer');

function createTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Variáveis SMTP_HOST, SMTP_USER e SMTP_PASS são obrigatórias');
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT || '587', 10),
    secure: SMTP_SECURE === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
}

const STATUS_COLOR = {
  'Inscrições abertas': '#22c55e',
  'Edital em breve': '#eab308',
  'Inscrições encerradas': '#ef4444',
  'Concluído': '#6b7280',
  'Sem concurso': '#9ca3af'
};

function buildEmailHtml(newAbertas, allAbertas) {
  const formatDate = (iso) => iso
    ? new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
    : '—';

  const cardHtml = (c) => `
    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:12px;background:#fff;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <span style="background:${STATUS_COLOR[c.status] || '#6b7280'};color:#fff;border-radius:4px;padding:2px 8px;font-size:12px;font-weight:600;">${c.status}</span>
        <strong style="font-size:15px;color:#111;">${c.instituto}</strong>
      </div>
      <p style="margin:0 0 4px;color:#374151;font-size:13px;">${c.nomeCompleto || ''}</p>
      <table style="font-size:12px;color:#6b7280;border-collapse:collapse;width:100%;">
        <tr>
          <td style="padding:2px 8px 2px 0"><b>Estado</b></td>
          <td>${c.estado || '—'}</td>
          <td style="padding:2px 8px 2px 16px"><b>Vagas</b></td>
          <td>${c.vagas ?? '—'}</td>
        </tr>
        <tr>
          <td style="padding:2px 8px 2px 0"><b>Inscrições até</b></td>
          <td>${formatDate(c.dataFim)}</td>
          <td style="padding:2px 8px 2px 16px"><b>Salário</b></td>
          <td>${c.salario ? `R$ ${c.salario}` : '—'}</td>
        </tr>
      </table>
      ${c.linkEdital ? `<a href="${c.linkEdital}" style="display:inline-block;margin-top:8px;font-size:12px;color:#2563eb;">Ver edital →</a>` : ''}
    </div>`;

  const newSection = newAbertas.length > 0 ? `
    <h2 style="color:#16a34a;margin-top:0;font-size:16px;">🟢 Novos concursos com inscrições abertas (${newAbertas.length})</h2>
    ${newAbertas.map(cardHtml).join('')}
  ` : '';

  const allSection = allAbertas.length > 0 ? `
    <h2 style="color:#374151;font-size:16px;margin-top:24px;">Todos os concursos abertos (${allAbertas.length})</h2>
    ${allAbertas.map(cardHtml).join('')}
  ` : '';

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:Arial,sans-serif;background:#f3f4f6;padding:24px;margin:0;">
  <div style="max-width:600px;margin:0 auto;">
    <div style="background:#1d4ed8;color:#fff;border-radius:8px 8px 0 0;padding:20px 24px;">
      <h1 style="margin:0;font-size:20px;">🗺️ IF Concursos Map — Alerta Diário</h1>
      <p style="margin:4px 0 0;opacity:.8;font-size:13px;">${new Date().toLocaleDateString('pt-BR', { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone:'America/Sao_Paulo' })}</p>
    </div>
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:0 0 8px 8px;padding:20px 24px;">
      ${newSection || '<p style="color:#6b7280;">Nenhum concurso novo detectado hoje.</p>'}
      ${allSection}
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
      <p style="font-size:11px;color:#9ca3af;text-align:center;margin:0;">
        Atualização automática pelo IF Concursos Map · <a href="http://localhost:3000" style="color:#9ca3af;">Ver mapa</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

async function sendAlert({ newAbertas, allAbertas }) {
  const to = process.env.ALERT_EMAIL_TO;
  if (!to) throw new Error('ALERT_EMAIL_TO não configurado');

  const transport = createTransport();

  const subject = newAbertas.length > 0
    ? `🟢 ${newAbertas.length} novo(s) concurso(s) IF com inscrições abertas!`
    : `📊 IF Concursos Map — Resumo diário (${allAbertas.length} abertos)`;

  await transport.sendMail({
    from: `"IF Concursos Map" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html: buildEmailHtml(newAbertas, allAbertas)
  });

  console.log(`[Alert] E-mail enviado para ${to}: "${subject}"`);
}

module.exports = { sendAlert };
