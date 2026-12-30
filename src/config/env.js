// Centralized public environment configuration reader.
// Only VITE_* variables belong in browser code. Secret credentials must stay server-side.
// Never log raw credential/key values.

import { AppError, ERROR_CODES } from '../domain/errors.js';

const DEFAULT_WEB3FORMS_KEY = 'c92fc004-6520-4c3f-81c6-86cf71ccdc87';
const DEFAULT_WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const DEFAULT_SITE_URL = 'https://safar-hamara-travel.vercel.app';
const DEFAULT_TIMEOUT_MS = 20000;

function readRawEnv() {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env;
  }
  return {};
}

function readString(raw, key, fallback = '') {
  const value = raw[key];
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

function readPositiveInt(raw, key, fallback) {
  const value = raw[key];
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
}

export function getEnv(rawOverride) {
  const raw = rawOverride ?? readRawEnv();
  const mode = readString(raw, 'VITE_APP_ENV', readString(raw, 'MODE', 'development'));
  const siteUrl = readString(raw, 'VITE_SITE_URL', DEFAULT_SITE_URL).replace(/\/+$/, '');
  const apiBaseUrl = readString(raw, 'VITE_API_BASE_URL', '').replace(/\/+$/, '');
  const apiMode = readString(raw, 'VITE_API_MODE', apiBaseUrl ? 'backend' : 'web3forms');
  const web3formsEndpoint = readString(raw, 'VITE_WEB3FORMS_ENDPOINT', DEFAULT_WEB3FORMS_ENDPOINT);
  const web3formsAccessKey = readString(raw, 'VITE_WEB3FORMS_ACCESS_KEY', DEFAULT_WEB3FORMS_KEY);
  const apiTimeoutMs = readPositiveInt(raw, 'VITE_API_TIMEOUT_MS', DEFAULT_TIMEOUT_MS);

  return {
    appEnv: mode,
    isProduction: mode === 'production',
    siteUrl,
    apiBaseUrl,
    apiMode,
    web3formsEndpoint,
    web3formsAccessKey,
    apiTimeoutMs,
    businessPhoneDisplay: readString(raw, 'VITE_BUSINESS_PHONE_DISPLAY', ''),
    businessPhoneE164: readString(raw, 'VITE_BUSINESS_PHONE_E164', ''),
    businessEmail: readString(raw, 'VITE_BUSINESS_EMAIL', ''),
  };
}

export const ENV = getEnv();

// Validates a required configuration value without printing secret values.
export function requireConfigValue(value, variableName) {
  if (!value || typeof value !== 'string' || !value.trim()) {
    throw new AppError({
      code: ERROR_CODES.CONFIG_ERROR,
      message: `Missing required configuration: ${variableName}`,
      userMessage: 'This service is temporarily unavailable due to a configuration issue. Please call or message us directly.',
      details: { variableName },
    });
  }
  return value.trim();
}

// Safe diagnostic summary for health checks/docs — never exposes keys or values.
export function getConfigStatus(env = ENV) {
  return {
    appEnv: env.appEnv,
    siteUrlConfigured: Boolean(env.siteUrl),
    backendApiConfigured: Boolean(env.apiBaseUrl),
    web3formsEndpointConfigured: Boolean(env.web3formsEndpoint),
    web3formsKeyConfigured: Boolean(env.web3formsAccessKey),
    web3formsKeySource:
      readRawEnv().VITE_WEB3FORMS_ACCESS_KEY ? 'env' : 'legacy-public-default',
    apiTimeoutMs: env.apiTimeoutMs,
  };
}
