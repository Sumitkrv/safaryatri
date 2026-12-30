// Resend Transactional Email Provider Adapter (zero extra dependencies, Phase 19).
// Uses native fetch against https://api.resend.com/emails.
// NEVER exposes API keys; NEVER fakes delivery when credentials are missing.

export async function sendViaResend({ apiKey, from, to, replyTo, subject, html, text, idempotencyKey, tags = [], timeoutMs = 10000, fetchImpl = fetch }) {
  if (!apiKey || !from) {
    return {
      accepted: false,
      status: 'PENDING',
      providerMessageId: null,
      errorCategory: 'PROVIDER_NOT_CONFIGURED',
    };
  }
  const recipients = Array.isArray(to) ? to.filter(Boolean) : [to].filter(Boolean);
  if (recipients.length === 0) {
    return {
      accepted: false,
      status: 'FAILED',
      providerMessageId: null,
      errorCategory: 'NO_RECIPIENT',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': String(idempotencyKey).slice(0, 128) } : {}),
      },
      body: JSON.stringify({
        from,
        to: recipients,
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html,
        text,
        ...(tags.length ? { tags } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.id) {
      return {
        accepted: false,
        status: 'FAILED',
        providerMessageId: null,
        errorCategory: `HTTP_${res.status}`,
      };
    }
    return {
      accepted: true,
      status: 'ACCEPTED',
      providerMessageId: data.id,
      errorCategory: null,
    };
  } catch (err) {
    return {
      accepted: false,
      status: 'FAILED',
      providerMessageId: null,
      errorCategory: err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
    };
  } finally {
    clearTimeout(timer);
  }
}
