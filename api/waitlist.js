// Vercel Serverless Function: /api/waitlist
// Zero dependencies (uses native Node fetch -> Resend REST API).
// Required Vercel Environment Variable:
//   RESEND_API_KEY   = re_xxxxxxxxx  (from resend.com -> API Keys)
// Optional Environment Variables:
//   OWNER_EMAIL      = waitlist@chewii.dev
//   FROM_EMAIL       = Chewii <noreply@chewii.dev>
//   REPLY_TO_EMAIL   = Chewii Support <support@chewii.dev>

const ALLOWED_ORIGINS = new Set([
  'https://chewii.dev',
  'https://www.chewii.dev',
  'http://127.0.0.1:8088',
  'http://localhost:8088'
]);

const SPIDER_LABELS = {
  unsure: 'Help me choose',
  both: 'Weaver + Dart',
  dart: 'Chewii Dart (9B Fast)',
  weaver: 'Chewii Weaver (35B MoE)',
  goliath: 'Chewii Goliath (Multi-Pass Cloud)'
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCorsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://chewii.dev';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Vary': 'Origin'
  };
}

function resolveLabels(body) {
  const spiderKey = String(body.spider || '').toLowerCase();
  const planKey = String(body.plan || '').toLowerCase();
  const pkgKey = String(body.pkg || '').toLowerCase();
  const engine = String(body.engine || '').trim();

  let spiderLabel = SPIDER_LABELS[spiderKey];
  if (!spiderLabel) {
    if (planKey === 'goliath') spiderLabel = SPIDER_LABELS.goliath;
    else if (planKey === 'cloud') spiderLabel = SPIDER_LABELS.weaver;
    else spiderLabel = SPIDER_LABELS.weaver;
  }

  let planLabel = 'Local Free · Windows & macOS';
  if (planKey === 'goliath' || spiderKey === 'goliath') {
    planLabel = 'Studio Goliath · Cloud Pro';
  } else if (planKey === 'cloud' || pkgKey === 'cloud') {
    planLabel = 'Chewii Cloud · Hosted';
  } else if (pkgKey === 'harness') {
    planLabel = 'Local Free · Studio Harness';
  } else if (pkgKey === 'model' || pkgKey === 'models') {
    planLabel = 'Local Free · GGUF Weights';
  }

  return { spiderLabel, planLabel, engine };
}

function buildConfirmationHtml(spiderLabel, planLabel) {
  const safeSpider = escapeHtml(spiderLabel);
  const safePlan = escapeHtml(planLabel);
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>You're on the Chewii.dev early access list</title>
</head>
<body style="margin:0; padding:0; background-color:#07080b; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#eceef4; -webkit-font-smoothing:antialiased;">
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">
    Your spot is locked in. One clean email the moment Chewii's spiders are loose.
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07080b; width:100%;">
    <tr>
      <td align="center" style="padding:36px 16px 48px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px; background-color:#0d0f14; border:1px solid #1d212b; border-radius:18px; overflow:hidden;">
          <tr>
            <td style="height:2px; background:linear-gradient(90deg, #0d0f14 0%, #2ee6a6 50%, #0d0f14 100%); font-size:0; line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding:36px 32px 16px;">
              <img src="https://chewii.dev/assets/spider_wave.png" width="84" height="84" alt="Chewii spider waving hello" style="display:block; width:84px; height:84px; border:0; margin:0 auto 14px;" />
              <div style="font-size:11px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; color:#2ee6a6; margin-bottom:10px;">
                CHEWII.DEV &middot; EARLY ACCESS
              </div>
              <h1 style="margin:0; font-size:28px; line-height:1.18; font-weight:800; letter-spacing:-0.03em; color:#f4f6fb;">
                You're in the web.
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 34px 24px; text-align:center;">
              <p style="margin:0; font-size:15px; line-height:1.65; color:#a3a8b8;">
                Spot reserved. We're busy training the Spiders, tightening the live Blender 5.2 forge, and making sure nothing levitates off <code style="font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:13px; color:#2ee6a6; background:#141821; padding:2px 6px; border-radius:5px;">Z=0</code> before we hand you the keys.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 30px 26px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#12151d; border:1px solid #1f2430; border-radius:12px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="font-size:11px; font-weight:600; letter-spacing:0.09em; text-transform:uppercase; color:#73798c; padding-bottom:10px;">
                          Your Reserved Setup
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0; border-top:1px solid #1d222e;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td style="font-size:13px; color:#8b91a3;">Selected Spider</td>
                              <td align="right" style="font-size:13.5px; font-weight:600; color:#f4f6fb;">${safeSpider}</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0; border-top:1px solid #1d222e;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td style="font-size:13px; color:#8b91a3;">Planned Track</td>
                              <td align="right" style="font-size:13.5px; font-weight:600; color:#2ee6a6;">${safePlan}</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0 0; border-top:1px solid #1d222e;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td style="font-size:13px; color:#8b91a3;">Status</td>
                              <td align="right" style="font-size:13px; font-weight:500; color:#cbd2e0;">Early Access Queue</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 34px 28px;">
              <p style="margin:0 0 12px; font-size:13.5px; font-weight:700; color:#eceef4; letter-spacing:-0.01em;">
                What happens next
              </p>
              <p style="margin:0 0 8px; font-size:13.5px; line-height:1.58; color:#9da3b4;">
                <span style="color:#2ee6a6; font-weight:700;">01.</span> &nbsp;I’ll email you when the download is ready. Writing a newsletter would require a level of organization I do not possess.
              </p>
              <p style="margin:0 0 8px; font-size:13.5px; line-height:1.58; color:#9da3b4;">
                <span style="color:#2ee6a6; font-weight:700;">02.</span> &nbsp;Local Dart &amp; Weaver weights stay free for your own GPU, on Windows and macOS.
              </p>
              <p style="margin:0; font-size:13.5px; line-height:1.58; color:#9da3b4;">
                <span style="color:#2ee6a6; font-weight:700;">03.</span> &nbsp;Want to tell us what engine or 3D workflow you wish AI stopped botching? Hit reply. A real indie dev reads every message.
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 34px 34px;">
              <a href="https://chewii.dev" style="display:inline-block; background-color:#2ee6a6; color:#06110d; font-size:14px; font-weight:700; text-decoration:none; padding:12px 24px; border-radius:10px; letter-spacing:-0.01em;">
                Visit chewii.dev &rarr;
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 30px; background-color:#0a0b0f; border-top:1px solid #181c26; text-align:center;">
              <p style="margin:0 0 6px; font-size:12px; color:#6d7386; line-height:1.5;">
                Built by an indie dev with ADHD, too many degrees, and a hyperfixation on local AI.
              </p>
              <p style="margin:0; font-size:12px; color:#555b6d;">
                <a href="https://chewii.dev" style="color:#8b91a3; text-decoration:none;">chewii.dev</a>
                &nbsp;&middot;&nbsp;
                <a href="https://chewii.dev/specs.html" style="color:#8b91a3; text-decoration:none;">Nerd specs</a>
                &nbsp;&middot;&nbsp;
                <a href="mailto:support@chewii.dev" style="color:#8b91a3; text-decoration:none;">support@chewii.dev</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildConfirmationText(spiderLabel, planLabel) {
  return [
    "You're in the web.",
    '',
    "Spot reserved on chewii.dev. We're busy training the Spiders, tightening the live Blender 5.2 forge, and making sure nothing levitates off Z=0 before we hand you the keys.",
    '',
    'YOUR RESERVED SETUP',
    `Selected Spider: ${spiderLabel}`,
    `Planned Track: ${planLabel}`,
    'Status: Early Access Queue',
    '',
    'What happens next:',
    '01. I’ll email you when the download is ready. Writing a newsletter would require a level of organization I do not possess.',
    '02. Local Dart & Weaver weights stay free for your own GPU, on Windows and macOS.',
    '03. Want to tell us what engine or 3D workflow you wish AI stopped botching? Hit reply. A real indie dev reads every message.',
    '',
    'https://chewii.dev | support@chewii.dev'
  ].join('\n');
}

function buildOwnerAlertHtml({ email, spiderLabel, planLabel, engine, source, at }) {
  const rows = [
    ['Email', email],
    ['Selected Spider', spiderLabel],
    ['Planned Track', planLabel],
    ['Primary Engine', engine || 'Not specified'],
    ['Source Page', source || 'chewii.dev'],
    ['Timestamp (UTC)', at]
  ];
  const rowHtml = rows
    .map(
      ([k, v]) => `<tr>
        <td style="padding:8px 0; border-top:1px solid #1d222e; font-size:13px; color:#8b91a3;">${escapeHtml(k)}</td>
        <td align="right" style="padding:8px 0; border-top:1px solid #1d222e; font-size:13px; font-weight:600; color:#f4f6fb;">${escapeHtml(v)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html>
<body style="margin:0; padding:24px; background:#07080b; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#eceef4;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px; margin:0 auto; background:#0d0f14; border:1px solid #1d212b; border-radius:14px; overflow:hidden;">
    <tr><td style="height:2px; background:#2ee6a6; font-size:0; line-height:0;">&nbsp;</td></tr>
    <tr>
      <td style="padding:24px;">
        <div style="font-size:11px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#2ee6a6; margin-bottom:6px;">CHEWII.DEV &middot; NEW WAITLIST SIGNUP</div>
        <h2 style="margin:0 0 16px; font-size:20px; color:#f4f6fb;">${escapeHtml(email)}</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rowHtml}</table>
        <p style="margin:18px 0 0; font-size:12px; color:#6d7386;">Hit reply in Zoho Mail to email this developer directly.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendResendEmail(apiKey, payload) {
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.message || `Resend HTTP ${resp.status}`);
  }
  return data;
}

module.exports = async function handler(req, res) {
  const cors = getCorsHeaders(req.headers.origin || '');
  Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
    }
  }
  body = body || {};

  // Silent spam honeypot check
  if (body.botcheck || body.website) {
    return res.status(200).json({ ok: true });
  }

  const email = String(body.email || '').trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Valid email is required' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ ok: false, error: 'RESEND_API_KEY is not configured' });
  }

  const fromEmail = process.env.FROM_EMAIL || 'Chewii <noreply@chewii.dev>';
  const replyToEmail = process.env.REPLY_TO_EMAIL || 'Chewii Support <support@chewii.dev>';
  const ownerEmail = process.env.OWNER_EMAIL || 'waitlist@chewii.dev';
  const source = String(body.source || 'chewii.dev').slice(0, 64);
  const at = new Date().toISOString();
  const { spiderLabel, planLabel, engine } = resolveLabels(body);

  const [userRes, ownerRes] = await Promise.allSettled([
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: [email],
      reply_to: replyToEmail,
      subject: "You're in the web. (Chewii Early Access)",
      html: buildConfirmationHtml(spiderLabel, planLabel),
      text: buildConfirmationText(spiderLabel, planLabel)
    }),
    sendResendEmail(apiKey, {
      from: fromEmail,
      to: [ownerEmail],
      reply_to: email,
      subject: `New Chewii.dev Waitlist Signup (${spiderLabel})`,
      html: buildOwnerAlertHtml({ email, spiderLabel, planLabel, engine, source, at }),
      text: `New Chewii.dev waitlist signup:\nEmail: ${email}\nSpider: ${spiderLabel}\nTrack: ${planLabel}\nEngine: ${engine || 'Not specified'}\nSource: ${source}\nTime: ${at}`
    })
  ]);

  const userSent = userRes.status === 'fulfilled';
  const ownerSent = ownerRes.status === 'fulfilled';

  if (!userSent && !ownerSent) {
    return res.status(502).json({
      ok: false,
      error: userRes.reason?.message || ownerRes.reason?.message || 'Email delivery failed'
    });
  }

  return res.status(200).json({
    ok: true,
    userConfirmationSent: userSent,
    ownerAlertSent: ownerSent
  });
}
