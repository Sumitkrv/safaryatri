// Real inquiry submission service (Phase 18 dual-mode adapter).
// - When VITE_API_BASE_URL is configured OR VITE_API_MODE === 'same-origin':
//   submits canonical JSON to POST /api/inquiries (or /api/contact) with Idempotency-Key.
//   Never silently falls back to Web3Forms if the backend API fails!
// - Otherwise preserves the real Web3Forms adapter (email-forwarding channel) until
//   DATABASE_URL and ADMIN_SESSION_SECRET are provisioned.
// Never fakes or simulates success.

import { BUSINESS } from '../config/business.js';
import { ENV, requireConfigValue } from '../config/env.js';
import { AppError, ERROR_CODES } from '../domain/errors.js';
import { httpRequest } from './httpClient.js';

export const SUBMIT_FAILED_MESSAGE = `We couldn't send your inquiry. Your details are still here: try again, or call us on ${BUSINESS.phoneDisplay}.`;

export function isBackendApiEnabled(env = ENV) {
  return Boolean(env.apiBaseUrl) || env.apiMode === 'same-origin' || env.apiMode === 'backend';
}

export function buildApiUrl(path, env = ENV) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return env.apiBaseUrl ? `${env.apiBaseUrl}${cleanPath}` : cleanPath;
}

export function getInquiryErrorMessage(error) {
  if (error instanceof AppError) {
    if (error.code === ERROR_CODES.TIMEOUT_ERROR) {
      return `The request took too long. Your details are still here: try again, or call us on ${BUSINESS.phoneDisplay}.`;
    }
    if (error.code === ERROR_CODES.NETWORK_ERROR) {
      return `We couldn't connect to send your inquiry. Check your internet and try again, or call us on ${BUSINESS.phoneDisplay}.`;
    }
    if (error.code === ERROR_CODES.CONFIG_ERROR) {
      return `Online inquiries are temporarily unavailable. Please call us on ${BUSINESS.phoneDisplay} or message us on WhatsApp.`;
    }
    if (error.status === 429) {
      return `Too many inquiry attempts in a short time. Please wait a few minutes or call us on ${BUSINESS.phoneDisplay}.`;
    }
    if (error.status === 422 && error.userMessage) {
      return error.userMessage;
    }
  }
  return SUBMIT_FAILED_MESSAGE;
}

export async function submitInquiry(fields, { timeoutMs = ENV.apiTimeoutMs, signal } = {}) {
  const accessKey = requireConfigValue(ENV.web3formsAccessKey, 'VITE_WEB3FORMS_ACCESS_KEY');
  const endpoint = requireConfigValue(ENV.web3formsEndpoint, 'VITE_WEB3FORMS_ENDPOINT');

  const { data, status } = await httpRequest(endpoint, {
    method: 'POST',
    body: { access_key: accessKey, ...fields },
    timeoutMs,
    signal,
  });

  if (!data?.success) {
    throw new AppError({
      code: ERROR_CODES.API_ERROR,
      status,
      message: data?.message || `Form service rejected inquiry (HTTP ${status})`,
      userMessage: SUBMIT_FAILED_MESSAGE,
      details: { status },
    });
  }

  return data;
}

export async function submitUnifiedInquiry(
  payload,
  web3formsFields,
  { idempotencyKey = '', endpointPath = '/api/inquiries', timeoutMs = ENV.apiTimeoutMs, signal, env = ENV } = {}
) {
  if (isBackendApiEnabled(env)) {
    const url = buildApiUrl(endpointPath, env);
    const { data, status } = await httpRequest(url, {
      method: 'POST',
      headers: {
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
        'X-Requested-With': 'SafarHamara',
      },
      body: payload,
      timeoutMs,
      signal,
    });
    if (!data?.success) {
      throw new AppError({
        code: ERROR_CODES.API_ERROR,
        status,
        message: data?.error || `Inquiry API rejected request (HTTP ${status})`,
        userMessage: data?.error || SUBMIT_FAILED_MESSAGE,
        details: { status, fields: data?.fields },
      });
    }
    return data;
  }

  // Fallback only when backend API mode is explicitly not enabled yet
  return submitInquiry(web3formsFields, { timeoutMs, signal });
}

export async function subscribeNewsletter(
  { email, consent, source = 'footer', botcheck = '' },
  { timeoutMs = ENV.apiTimeoutMs, signal, env = ENV } = {}
) {
  if (!isBackendApiEnabled(env)) {
    throw new AppError({
      code: ERROR_CODES.CONFIG_ERROR,
      status: 0,
      message: 'Newsletter backend API is not enabled in this deployment.',
      userMessage: `Newsletter sign-up is not active on this site yet. Request itinerary ideas via WhatsApp or email ${BUSINESS.email}.`,
    });
  }

  const url = buildApiUrl('/api/newsletter/subscribe', env);
  const { data, status } = await httpRequest(url, {
    method: 'POST',
    headers: { 'X-Requested-With': 'SafarHamara' },
    body: { email, consent, source, botcheck },
    timeoutMs,
    signal,
  });

  if (!data?.success) {
    throw new AppError({
      code: ERROR_CODES.API_ERROR,
      status,
      message: data?.error || `Newsletter API rejected request (HTTP ${status})`,
      userMessage: data?.error || 'Could not process subscription right now. Please try again.',
      details: { status },
    });
  }

  return data;
}
