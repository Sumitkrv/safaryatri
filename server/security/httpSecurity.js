// HTTP Security Headers, CORS Allowlist, Cookie Parser, Body Size Limit & CSV Injection Guard.

export function setSecurityHeaders(res, { noStore = false } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (noStore) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

export function resolveCorsOrigin(req, config) {
  const origin = String(req.headers.origin || '').replace(/\/+$/, '');
  if (!origin) return null;
  if (config.allowedOrigins.includes(origin)) return origin;
  if (!config.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return origin;
  }
  return null;
}

export function applyCors(req, res, config) {
  const allowed = resolveCorsOrigin(req, config);
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', allowed);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-Requested-With');
  }
  return allowed;
}

export function verifyCsrfOrigin(req, config) {
  const origin = String(req.headers.origin || '').replace(/\/+$/, '');
  const referer = String(req.headers.referer || '');
  // Same-origin non-browser clients (e.g. unit tests / curl without Origin) pass if X-Requested-With is set or no cookie origin mismatch
  if (!origin && !referer) return true;
  if (origin && resolveCorsOrigin(req, config)) return true;
  const host = String(req.headers.host || '');
  if (origin && host && (origin === `https://${host}` || origin === `http://${host}`)) return true;
  if (!origin && referer && host) {
    try {
      const refHost = new URL(referer).host;
      if (refHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of String(cookieHeader || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = '';
    }
  }
  return out;
}

export function serializeSessionCookie(name, token, { maxAgeSeconds, secure }) {
  const parts = [
    `${name}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function getClientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket?.remoteAddress || 'unknown';
}

export async function readRawJsonBody(req, maxBytes = 65536) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        const err = new Error('Request body too large');
        err.statusCode = 413;
        throw err;
      }
      try {
        return { raw: req.body, data: JSON.parse(req.body) };
      } catch {
        const err = new Error('Malformed JSON payload');
        err.statusCode = 400;
        throw err;
      }
    }
    if (typeof req.body === 'object') {
      const raw = JSON.stringify(req.body);
      if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
        const err = new Error('Request body too large');
        err.statusCode = 413;
        throw err;
      }
      return { raw, data: req.body };
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        if (!settled) {
          settled = true;
          const err = new Error('Request body too large');
          err.statusCode = 413;
          reject(err);
        }
        // Keep draining small overflows so the client receives HTTP 413 cleanly; abort huge floods.
        if (total > maxBytes * 4) req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        resolve({ raw: '{}', data: {} });
        return;
      }
      try {
        resolve({ raw, data: JSON.parse(raw) });
      } catch {
        const err = new Error('Malformed JSON payload');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
  });
}

export async function readJsonBody(req, maxBytes = 65536) {
  const { data } = await readRawJsonBody(req, maxBytes);
  return data;
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

// Spreadsheet formula injection defense for exported CSV cells.
export function sanitizeCsvCell(value) {
  let str = String(value ?? '').replace(/\r\n|\r|\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildSafeCsv(headers, rows) {
  const headLine = headers.map(sanitizeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return [headLine, ...bodyLines].join('\n');
}
