// Official Meta WhatsApp Cloud API Adapter (zero unofficial libraries, Phase 19).
// Sends approved template messages only when authorized credentials exist.
// Click-to-chat (wa.me) remains primary whenever official API credentials are absent.

export async function sendWhatsAppTemplate({
  accessToken,
  phoneNumberId,
  apiVersion = 'v21.0',
  toE164,
  templateName,
  languageCode = 'en',
  bodyParams = [],
  timeoutMs = 10000,
  fetchImpl = fetch,
}) {
  if (!accessToken || !phoneNumberId) {
    return {
      accepted: false,
      status: 'PENDING',
      providerMessageId: null,
      errorCategory: 'PROVIDER_NOT_CONFIGURED',
    };
  }
  const toDigits = String(toE164 || '').replace(/\D/g, '');
  if (!toDigits || !templateName) {
    return {
      accepted: false,
      status: 'FAILED',
      providerMessageId: null,
      errorCategory: 'INVALID_RECIPIENT_OR_TEMPLATE',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toDigits,
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          ...(bodyParams.length > 0
            ? {
                components: [
                  {
                    type: 'body',
                    parameters: bodyParams.map((text) => ({ type: 'text', text: String(text) })),
                  },
                ],
              }
            : {}),
        },
      }),
    });
    const data = await res.json().catch(() => ({}));
    const messageId = data?.messages?.[0]?.id || null;
    if (!res.ok || !messageId) {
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
      providerMessageId: messageId,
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
