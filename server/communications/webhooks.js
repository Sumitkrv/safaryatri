// Webhook Signature Verification & Signed Unsubscribe Tokens (Phase 19).
// Uses timing-safe HMAC-SHA256 verification and replay-window protection.

import crypto from 'node:crypto';

export function verifyWhatsAppChallenge({ mode, token, challenge }, expectedVerifyToken) {
  if (mode !== 'subscribe' || !expectedVerifyToken || !token || !challenge) return null;
  const a = Buffer.from(String(token), 'utf8');
  const b = Buffer.from(String(expectedVerifyToken), 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return String(challenge);
}

export function verifyWhatsAppSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret || !signatureHeader || typeof rawBody !== 'string') return false;
  if (!String(signatureHeader).startsWith('sha256=')) return false;
  const expected = `sha256=${crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex')}`;
  const a = Buffer.from(String(signatureHeader), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyResendWebhookSignature(rawBody, { id, timestamp, signature }, signingSecret, { maxAgeSeconds = 300, nowSeconds = Math.floor(Date.now() / 1000) } = {}) {
  if (!signingSecret || !id || !timestamp || !signature) return false;
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(nowSeconds - tsNum) > maxAgeSeconds) return false;
  const secretBytes = signingSecret.startsWith('whsec_')
    ? Buffer.from(signingSecret.slice(6), 'base64')
    : Buffer.from(signingSecret, 'utf8');
  const signedPayload = `${id}.${timestamp}.${rawBody}`;
  const computed = crypto.createHmac('sha256', secretBytes).update(signedPayload, 'utf8').digest('base64');
  // Header may contain space-delimited entries like "v1,base64sig"
  return String(signature)
    .split(' ')
    .some((entry) => {
      const sigPart = entry.includes(',') ? entry.split(',')[1] : entry;
      if (!sigPart) return false;
      const a = Buffer.from(sigPart, 'utf8');
      const b = Buffer.from(computed, 'utf8');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    });
}

export function signUnsubscribeToken(email, secret) {
  if (!secret || secret.length < 16) {
    throw new Error('UNSUBSCRIBE_SECRET must be configured with at least 16 characters');
  }
  const normalized = String(email || '').trim().toLowerCase();
  const payload = Buffer.from(JSON.stringify({ email: normalized }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(token, secret) {
  if (!token || !secret || secret.length < 16) return null;
  const dot = String(token).indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof parsed?.email === 'string' && parsed.email.includes('@') ? parsed.email : null;
  } catch {
    return null;
  }
}
