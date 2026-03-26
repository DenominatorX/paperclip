/**
 * Send a transactional email via Resend.
 * Requires env.RESEND_API_KEY and env.FROM_EMAIL to be set.
 *
 * Setup:
 *   wrangler secret put RESEND_API_KEY   # your Resend API key
 *   wrangler secret put FROM_EMAIL       # e.g. noreply@denominatorx.com
 */
export async function sendEmail(env, { to, subject, html }) {
  if (!env.RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY not set — skipping email send')
    return
  }

  const from = env.FROM_EMAIL || 'noreply@denominatorx.com'

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, html }),
  })

  if (!res.ok) {
    const body = await res.text()
    console.error('[email] Resend error:', res.status, body)
    throw new Error('Failed to send email')
  }
}
