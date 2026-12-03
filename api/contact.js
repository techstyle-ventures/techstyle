/**
 * Vercel Serverless Function for handling contact inquiry and strategy session forms.
 * Expects RESEND_API_KEY in Vercel environment variables.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanField(value, maxLen = 2000) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function buildEmailContent(data) {
  const isBooking = data.formType === 'booking';
  const subject = isBooking
    ? `New Strategy Session Request from ${data.name}`
    : `New Inquiry from ${data.name}${data.company ? ` (${data.company})` : ''}`;

  const rows = isBooking
    ? [
        ['Type', '30-Minute AI Strategy Session'],
        ['Name', data.name],
        ['Work Email', data.email],
        ['Preferred Time', data.preferredTime || 'Not specified'],
        ['Primary Focus Area', data.notes || 'Not specified'],
      ]
    : [
        ['Type', 'General Inquiry'],
        ['Name', data.name],
        ['Work Email', data.email],
        ['Company', data.company || 'Not specified'],
        ['Target Solution', data.service || 'Not specified'],
        ['Details', data.details],
      ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;font-weight:600;vertical-align:top;border-bottom:1px solid #eee;">${escapeHtml(label)}</td><td style="padding:8px 12px;white-space:pre-wrap;border-bottom:1px solid #eee;">${escapeHtml(val)}</td></tr>`
    )
    .join('');

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;color:#111;">
      <h2 style="margin-bottom:16px;">${escapeHtml(subject)}</h2>
      <table style="width:100%;border-collapse:collapse;border:1px solid #eee;">
        ${htmlRows}
      </table>
    </div>
  `.trim();

  const text = rows.map(([label, val]) => `${label}: ${val}`).join('\n');
  return { subject, html, text };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Missing request body' });
  }

  // Honeypot check: silently succeed for bots
  if (cleanField(body.website, 200)) {
    return res.status(200).json({ ok: true });
  }

  const formType = body.formType === 'booking' ? 'booking' : 'inquiry';
  const data = {
    formType,
    name: cleanField(body.name, 120),
    email: cleanField(body.email, 200),
    company: cleanField(body.company, 160),
    service: cleanField(body.service, 120),
    details: cleanField(body.details, 4000),
    preferredTime: cleanField(body.preferredTime, 120),
    notes: cleanField(body.notes, 1000),
  };

  if (!data.name) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (!EMAIL_RE.test(data.email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (formType === 'inquiry' && !data.details) {
    return res.status(400).json({ error: 'Please describe your workflow or inquiry.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured');
    return res.status(500).json({
      error: 'Email service is not configured yet. Please email contact@reyanlabs.com directly.',
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || 'contact@reyanlabs.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'TechStyle Ventures <noreply@techstyleventures.com>';
  const { subject, html, text } = buildEmailContent(data);

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: data.email,
        subject,
        html,
        text,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      console.error('Resend API error:', resendRes.status, errText);
      let detail = '';
      try {
        const parsed = JSON.parse(errText);
        if (parsed && parsed.message) detail = ` (${parsed.message})`;
      } catch {
        // ignore non-JSON error body
      }
      return res.status(502).json({
        error: `Unable to deliver your message right now${detail}. Please try again or email contact@reyanlabs.com.`,
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact handler error:', err);
    return res.status(500).json({
      error: 'Network error while sending your message. Please try again.',
    });
  }
};
