// Protected Admin API Client (Phase 18).
// Uses HttpOnly session cookies via credentials: 'include' — never stores tokens in localStorage.

import { buildApiUrl } from './inquiryService.js';

async function adminFetch(path, { method = 'GET', body } = {}) {
  const url = buildApiUrl(path);
  const headers = { 'X-Requested-With': 'SafarHamara' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const adminApi = {
  me: () => adminFetch('/api/admin/auth/me'),
  login: (email, password) => adminFetch('/api/admin/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => adminFetch('/api/admin/auth/logout', { method: 'POST' }),
  stats: () => adminFetch('/api/admin/inquiries/statistics'),
  staff: () => adminFetch('/api/admin/staff'),
  listInquiries: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, String(v).trim());
    }
    return adminFetch(`/api/admin/inquiries?${qs.toString()}`);
  },
  getInquiry: (id) => adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}`),
  updateStatus: (id, status, note = '') =>
    adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status, note } }),
  addNote: (id, body) =>
    adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}/notes`, { method: 'POST', body: { body } }),
  updateAssignment: (id, payload) =>
    adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}/assignment`, { method: 'PATCH', body: payload }),
  sendQuotation: (id, payload) =>
    adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}/quotation`, { method: 'POST', body: payload }),
  commsSettings: () => adminFetch('/api/admin/communications/settings'),
  newsletter: (params = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, String(v).trim());
    }
    const query = qs.toString();
    return adminFetch(`/api/admin/newsletter${query ? `?${query}` : ''}`);
  },
  newsletterExportUrl: () => buildApiUrl('/api/admin/newsletter/export'),
  exportCsvUrl: () => buildApiUrl('/api/admin/inquiries/export'),
};
