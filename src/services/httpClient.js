// Centralized HTTP client built on native fetch (zero external dependencies).
// Handles base URL resolution, timeouts, AbortController signal chaining,
// JSON parsing, optional auth headers, and normalized AppError responses.
// Never logs sensitive headers or request credentials.

import { ENV } from '../config/env.js';
import { AppError, ERROR_CODES } from '../domain/errors.js';

function resolveUrl(url, baseUrl) {
  if (/^https?:\/\//i.test(url)) return url;
  if (!baseUrl) {
    throw new AppError({
      code: ERROR_CODES.CONFIG_ERROR,
      message: `Cannot resolve relative API URL "${url}" because VITE_API_BASE_URL is not configured.`,
      userMessage: 'This service is not connected to a backend yet.',
      details: { url },
    });
  }
  const trimmedPath = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl.replace(/\/+$/, '')}${trimmedPath}`;
}

export async function httpRequest(url, options = {}) {
  const {
    method = 'GET',
    baseUrl = ENV.apiBaseUrl,
    headers = {},
    body,
    timeoutMs = ENV.apiTimeoutMs,
    signal: externalSignal,
    getAuthHeaders,
    parseAs = 'json',
  } = options;

  const targetUrl = resolveUrl(url, baseUrl);
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new AppError({
        code: ERROR_CODES.ABORTED,
        message: 'Request aborted before dispatch',
        userMessage: 'The request was cancelled.',
      });
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const authHeaders = typeof getAuthHeaders === 'function' ? await getAuthHeaders() : null;
    const mergedHeaders = {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(authHeaders || {}),
      ...headers,
    };

    const response = await fetch(targetUrl, {
      method,
      headers: mergedHeaders,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      signal: controller.signal,
    });

    let data = null;
    if (parseAs === 'json') {
      data = await response.json().catch(() => null);
    } else if (parseAs === 'text') {
      data = await response.text().catch(() => null);
    }

    if (!response.ok) {
      const code = response.status >= 500 ? ERROR_CODES.SERVER_ERROR : ERROR_CODES.API_ERROR;
      throw new AppError({
        code,
        status: response.status,
        message: data?.message || `HTTP ${response.status} from ${method} ${targetUrl}`,
        userMessage:
          response.status >= 500
            ? 'The service is temporarily unavailable. Please try again in a moment.'
            : 'We could not complete your request. Please check your details and try again.',
        details: { status: response.status },
      });
    }

    return { status: response.status, ok: response.ok, data };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (timedOut) {
      throw new AppError({
        code: ERROR_CODES.TIMEOUT_ERROR,
        message: `Request timed out after ${timeoutMs}ms`,
        userMessage: 'The request took too long. Please check your connection and try again.',
        details: { timeoutMs },
        cause: error,
      });
    }
    if (error?.name === 'AbortError') {
      throw new AppError({
        code: ERROR_CODES.ABORTED,
        message: 'Request was cancelled',
        userMessage: 'The request was cancelled.',
        cause: error,
      });
    }
    throw new AppError({
      code: ERROR_CODES.NETWORK_ERROR,
      message: error?.message || 'Network request failed',
      userMessage: 'Unable to reach the service. Please check your internet connection and try again.',
      cause: error,
    });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
