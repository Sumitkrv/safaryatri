// Protected Admin CRM Lead Management Dashboard (/admin — Phase 18).
// All metrics, lists, statuses, notes, and timelines come strictly from real backend APIs.
// Unauthenticated visitors are redirected to /admin/login on HTTP 401.

import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { adminApi } from '../services/adminService.js';
import { ROUTES } from '../config/routes.js';
import { LOGO_MARK_SRC } from '../config/navigation.js';
import { ALLOWED_TRANSITIONS, LEAD_STATUSES } from '../../server/domain/leadLifecycle.js';

const STATUS_BADGE = {
  NEW: 'bg-[#E6EFE9] text-[#123D36] border-[#C3D4C9]',
  CONTACTED: 'bg-[#E7F0F4] text-[#1F4A59] border-[#C1D5DD]',
  FOLLOW_UP_REQUIRED: 'bg-[#FDF4E2] text-[#7D5211] border-[#E7BE7B]',
  QUOTATION_PENDING: 'bg-[#F9EFEA] text-[#983E25] border-[#E5C9BC]',
  QUOTATION_SENT: 'bg-[#E9EFE4] text-[#2F4F2F] border-[#C8D8BE]',
  NEGOTIATION: 'bg-[#FDF4E2] text-[#7D5211] border-[#E7BE7B]',
  BOOKING_PENDING: 'bg-[#F9EFEA] text-[#983E25] border-[#E5C9BC]',
  BOOKING_CONFIRMED: 'bg-[#123D36] text-[#E7BE7B] border-[#123D36]',
  COMPLETED: 'bg-[#D6E4DB] text-[#172822] border-[#B2C9BC]',
  CLOSED: 'bg-[#ECEAE4] text-[#455A52] border-[#D9D5CC]',
  CANCELLED: 'bg-[#FAEDEC] text-[#A2302B] border-[#E4BFBC]',
};

const DELIVERY_BADGE = {
  PENDING: 'bg-[#FDF4E2] text-[#7D5211] border-[#E7BE7B]',
  PROCESSING: 'bg-[#E7F0F4] text-[#1F4A59] border-[#C1D5DD]',
  ACCEPTED: 'bg-[#E6EFE9] text-[#123D36] border-[#C3D4C9]',
  DELIVERED: 'bg-[#123D36] text-[#E7BE7B] border-[#123D36]',
  FAILED: 'bg-[#FAEDEC] text-[#A2302B] border-[#E4BFBC]',
  CANCELLED: 'bg-[#ECEAE4] text-[#455A52] border-[#D9D5CC]',
  UNKNOWN: 'bg-[#ECEAE4] text-[#455A52] border-[#D9D5CC]',
};

const EMPTY_QUOTE = {
  priceDisplay: '',
  taxes: '',
  validUntil: '',
  inclusions: '',
  exclusions: '',
  paymentTerms: '',
  cancellationTerms: '',
};

const formatWaDigits = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [stats, setStats] = useState(null);
  const [staff, setStaff] = useState([]);
  const [listData, setListData] = useState({ items: [], pagination: { page: 1, pageSize: 15, total: 0, totalPages: 1 } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Filters
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  // Selected lead detail drawer
  const [selectedLead, setSelectedLead] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [assignInput, setAssignInput] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Phase 19: Tabs, Newsletter, Comms Status & Quotation Form
  const [activeTab, setActiveTab] = useState('leads');
  const [newsletterData, setNewsletterData] = useState({ items: [], stats: { total: 0, active: 0, unsubscribed: 0 } });
  const [nlQuery, setNlQuery] = useState('');
  const [nlStatusFilter, setNlStatusFilter] = useState('');
  const [commsSettings, setCommsSettings] = useState(null);
  const [tabBusy, setTabBusy] = useState(false);
  const [quoteForm, setQuoteForm] = useState(EMPTY_QUOTE);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sRes, lRes, stRes] = await Promise.all([
        adminApi.stats(),
        adminApi.listInquiries({ page, pageSize: 15, q, status: statusFilter, inquiryType: typeFilter }),
        adminApi.staff(),
      ]);
      setStats(sRes.statistics);
      setListData({ items: lRes.items, pagination: lRes.pagination });
      setStaff(stRes.items || []);
    } catch (err) {
      if (err.status === 401) {
        navigate(ROUTES.ADMIN_LOGIN, { replace: true });
        return;
      }
      setError(err.message || 'Unable to load leads from server.');
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter, typeFilter, navigate]);

  useEffect(() => {
    let active = true;
    adminApi
      .me()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setAuthChecking(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) navigate(ROUTES.ADMIN_LOGIN, { replace: true });
        else {
          setError(err.message || 'Authentication service unavailable.');
          setAuthChecking(false);
        }
      });
    return () => { active = false; };
  }, [navigate]);

  const loadNewsletter = useCallback(async () => {
    setTabBusy(true);
    setError('');
    try {
      const res = await adminApi.newsletter({ q: nlQuery, status: nlStatusFilter });
      setNewsletterData({ items: res.items || [], stats: res.stats || { total: 0, active: 0, unsubscribed: 0 } });
    } catch (err) {
      if (err.status === 401) navigate(ROUTES.ADMIN_LOGIN, { replace: true });
      else setError(err.message || 'Unable to load newsletter subscribers.');
    } finally {
      setTabBusy(false);
    }
  }, [nlQuery, nlStatusFilter, navigate]);

  const loadCommsSettings = useCallback(async () => {
    setTabBusy(true);
    setError('');
    try {
      const res = await adminApi.commsSettings();
      setCommsSettings(res.settings || null);
    } catch (err) {
      if (err.status === 401) navigate(ROUTES.ADMIN_LOGIN, { replace: true });
      else setError(err.message || 'Unable to load communication diagnostics.');
    } finally {
      setTabBusy(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    if (activeTab === 'leads') loadDashboard();
    else if (activeTab === 'newsletter') loadNewsletter();
    else if (activeTab === 'comms') loadCommsSettings();
  }, [user, activeTab, loadDashboard, loadNewsletter, loadCommsSettings]);

  const openLead = async (id) => {
    setDetailLoading(true);
    setFeedback('');
    setNoteInput('');
    setStatusNote('');
    setQuoteForm(EMPTY_QUOTE);
    try {
      const res = await adminApi.getInquiry(id);
      setSelectedLead(res.inquiry);
      setFollowUpInput(res.inquiry.followUpDate || '');
      setAssignInput(res.inquiry.assignedTo || '');
    } catch (err) {
      setFeedback(err.message || 'Could not load lead details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!selectedLead || actionBusy) return;
    setActionBusy(true);
    setFeedback('');
    try {
      const res = await adminApi.updateStatus(selectedLead.id, nextStatus, statusNote);
      setSelectedLead(res.inquiry);
      setStatusNote('');
      setFeedback(`Status updated to ${nextStatus.replace(/_/g, ' ')}.`);
      loadDashboard();
    } catch (err) {
      setFeedback(err.message || 'Could not update status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedLead || !noteInput.trim() || actionBusy) return;
    setActionBusy(true);
    setFeedback('');
    try {
      await adminApi.addNote(selectedLead.id, noteInput.trim());
      setNoteInput('');
      await openLead(selectedLead.id);
      setFeedback('Internal note saved.');
    } catch (err) {
      setFeedback(err.message || 'Could not save note.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAssignmentSave = async () => {
    if (!selectedLead || actionBusy) return;
    setActionBusy(true);
    setFeedback('');
    try {
      const res = await adminApi.updateAssignment(selectedLead.id, {
        assignedTo: assignInput || null,
        followUpDate: followUpInput || null,
      });
      setSelectedLead(res.inquiry);
      setFeedback('Assignment & follow-up updated.');
      loadDashboard();
    } catch (err) {
      setFeedback(err.message || 'Could not save assignment.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSendQuotation = async (e) => {
    e.preventDefault();
    if (!selectedLead || actionBusy) return;
    if (!quoteForm.priceDisplay.trim()) {
      setFeedback('Enter a verified quotation price before dispatching.');
      return;
    }
    setActionBusy(true);
    setFeedback('');
    try {
      const res = await adminApi.sendQuotation(selectedLead.id, quoteForm);
      setQuoteForm(EMPTY_QUOTE);
      await openLead(selectedLead.id);
      setFeedback(`Quotation recorded — email status: ${res.notification?.status || 'PENDING'}${res.notification?.errorCategory ? ` (${res.notification.errorCategory})` : ''}.`);
    } catch (err) {
      setFeedback(err.message || 'Could not record quotation.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      navigate(ROUTES.ADMIN_LOGIN, { replace: true });
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center gap-2 text-sm font-semibold text-[#123D36]">
        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
        Verifying session…
      </div>
    );
  }

  const allowedNextStatuses = selectedLead
    ? (ALLOWED_TRANSITIONS[selectedLead.status] || []).filter((s) => s !== 'BOOKING_CONFIRMED' || user?.role === 'admin')
    : [];

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#123D36] text-[#F8F5EF] border-b border-[#E7BE7B]/30 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <img src={LOGO_MARK_SRC} alt="" className="w-8 h-8 rounded-full object-cover border border-[#E7BE7B]/50 shrink-0" />
          <div className="min-w-0">
            <span className="block text-sm font-bold leading-tight truncate">Safar Hamara CRM</span>
            <span className="block text-[11px] text-[#E7BE7B] truncate">Lead Management &amp; Inquiries</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user && (
            <span className="hidden sm:inline text-xs text-[#D6E4DB]">
              {user.fullName} ({user.role})
            </span>
          )}
          <Link to={ROUTES.HOME} className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-[#D6E4DB] hover:text-[#E7BE7B]">
            Site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-3.5 rounded-full border border-[#E7BE7B]/45 text-xs font-semibold text-[#F8F5EF] hover:bg-[#1E534A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {error && (
          <div role="alert" className="rounded-xl bg-[#FAEDEC] border border-[#E4BFBC] p-4 text-xs font-semibold text-[#A2302B] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav aria-label="CRM sections" className="flex flex-wrap gap-2 border-b border-[#E4DFD5] pb-3">
          {[
            { id: 'leads', label: 'Leads CRM' },
            { id: 'newsletter', label: 'Newsletter' },
            { id: 'comms', label: 'Comms Status' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#123D36] text-[#F8F5EF]'
                  : 'bg-[#FFFDFA] border border-[#D9D5CC] text-[#455A52] hover:bg-[#E6EFE9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'leads' && (
        <>
        {/* KPI Cards (computed strictly from real DB records) */}
        {stats && (
          <section aria-label="Lead statistics" className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Total', value: stats.totalInquiries },
              { label: 'New', value: stats.newInquiries },
              { label: 'Follow-ups', value: stats.pendingFollowUps },
              { label: 'Quotations', value: stats.quotationsRequested },
              { label: 'Active', value: stats.activeLeads },
              { label: 'Confirmed', value: stats.confirmedBookings },
              { label: 'Closed', value: stats.closedLeads },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl bg-[#FFFDFA] border border-[#E4DFD5] p-4">
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#566A62]">{kpi.label}</span>
                <span className="block text-2xl font-bold text-[#123D36] mt-1">{kpi.value}</span>
              </div>
            ))}
          </section>
        )}

        {/* Toolbar */}
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#566A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search leads"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search reference ID, customer, email, phone, package…"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs focus:outline-none focus:border-[#123D36]"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="min-h-[40px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
          <select
            aria-label="Filter by inquiry type"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="min-h-[40px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs font-semibold"
          >
            <option value="">All Types</option>
            {['general', 'destination', 'package', 'custom', 'consultation', 'group', 'family', 'corporate', 'honeymoon'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadDashboard}
            className="min-h-[40px] px-3.5 rounded-xl border border-[#D9D5CC] text-xs font-semibold hover:bg-[#E6EFE9] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          {user?.role === 'admin' && (
            <a
              href={adminApi.exportCsvUrl()}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#123D36] text-[#F8F5EF] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0B2722]"
            >
              <Download className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
              Export CSV
            </a>
          )}
        </div>

        {/* Lead Table */}
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] overflow-hidden shadow-[0_8px_24px_-12px_rgba(11,39,34,0.1)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs border-collapse">
              <thead className="bg-[#F2EDE4] text-[#566A62] uppercase tracking-[0.06em] border-b border-[#E4DFD5]">
                <tr>
                  <th className="py-3 px-4 font-bold">Reference</th>
                  <th className="py-3 px-4 font-bold">Customer</th>
                  <th className="py-3 px-4 font-bold">Type</th>
                  <th className="py-3 px-4 font-bold">Trip / Package</th>
                  <th className="py-3 px-4 font-bold">Dates</th>
                  <th className="py-3 px-4 font-bold">Pax</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Submitted</th>
                  <th className="py-3 px-4 font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7DD]">
                {listData.items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[#566A62]">
                      {loading ? 'Loading inquiries…' : 'No inquiries match the current filters.'}
                    </td>
                  </tr>
                ) : (
                  listData.items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8F5EF]/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#123D36] whitespace-nowrap">{item.referenceId}</td>
                      <td className="py-3 px-4">
                        <span className="block font-bold text-[#172822]">{item.customer?.fullName}</span>
                        <span className="block text-[11px] text-[#566A62]">{item.customer?.phone}</span>
                      </td>
                      <td className="py-3 px-4 capitalize text-[#455A52]">{item.inquiryType}</td>
                      <td className="py-3 px-4 font-medium text-[#172822]">
                        {item.packageName || (item.destinationIds || []).join(', ') || 'General'}
                      </td>
                      <td className="py-3 px-4 text-[#455A52] whitespace-nowrap">
                        {item.flexibleDates ? (item.travelDates?.approxMonth || 'Flexible') : item.travelDates?.startDate || 'TBD'}
                      </td>
                      <td className="py-3 px-4 text-[#455A52]">{item.travelers?.total || 1}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${STATUS_BADGE[item.status] || ''}`}>
                          {item.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#566A62] whitespace-nowrap">{fmtDate(item.createdAt)}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => openLead(item.id)}
                          className="text-xs font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-2 cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-[#E4DFD5] bg-[#F8F5EF] flex items-center justify-between text-xs text-[#455A52]">
            <span>
              Showing {listData.items.length} of {listData.pagination.total} inquiries (Page {listData.pagination.page} / {listData.pagination.totalPages})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-10 h-10 rounded-lg border border-[#D9D5CC] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= listData.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next page"
                className="w-10 h-10 rounded-lg border border-[#D9D5CC] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Distribution Summary */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#123D36]">Status Distribution</h2>
              {Object.keys(stats.byStatus).length === 0 ? (
                <p className="text-xs text-[#566A62]">No records yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {Object.entries(stats.byStatus).map(([k, v]) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span className="text-[#455A52]">{k.replace(/_/g, ' ')}</span>
                      <span className="font-bold text-[#172822]">{v}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#123D36]">Lead Sources</h2>
              {Object.keys(stats.bySource).length === 0 ? (
                <p className="text-xs text-[#566A62]">No records yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {Object.entries(stats.bySource).map(([k, v]) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span className="text-[#455A52] font-mono break-all">{k}</span>
                      <span className="font-bold text-[#172822]">{v}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        </>
        )}

        {/* Phase 19: Newsletter Subscribers Tab */}
        {activeTab === 'newsletter' && (
          <section aria-label="Newsletter subscribers" className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Total', value: newsletterData.stats.total },
                { label: 'Active', value: newsletterData.stats.active },
                { label: 'Unsubscribed', value: newsletterData.stats.unsubscribed },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-xl bg-[#FFFDFA] border border-[#E4DFD5] p-3 sm:p-4 min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[#566A62] truncate">{kpi.label}</span>
                  <span className="block text-xl sm:text-2xl font-bold text-[#123D36] mt-1">{kpi.value}</span>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-4 flex flex-wrap items-center gap-3">
              <input
                type="search"
                aria-label="Search subscribers"
                value={nlQuery}
                onChange={(e) => setNlQuery(e.target.value)}
                placeholder="Search subscriber email…"
                className="flex-1 min-w-[200px] min-h-[40px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
              />
              <select
                aria-label="Filter subscriber status"
                value={nlStatusFilter}
                onChange={(e) => setNlStatusFilter(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs font-semibold"
              >
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="unsubscribed">Unsubscribed</option>
              </select>
              <button
                type="button"
                onClick={loadNewsletter}
                className="min-h-[40px] px-3.5 rounded-xl border border-[#D9D5CC] text-xs font-semibold hover:bg-[#E6EFE9] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${tabBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                Refresh
              </button>
              {user?.role === 'admin' && (
                <a
                  href={adminApi.newsletterExportUrl()}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#123D36] text-[#F8F5EF] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0B2722]"
                >
                  <Download className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
                  Export CSV
                </a>
              )}
            </div>
            <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-xs border-collapse">
                  <thead className="bg-[#F2EDE4] text-[#566A62] uppercase tracking-[0.06em] border-b border-[#E4DFD5]">
                    <tr>
                      <th className="py-3 px-4 font-bold">Email</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Source</th>
                      <th className="py-3 px-4 font-bold">Subscribed</th>
                      <th className="py-3 px-4 font-bold">Unsubscribed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE7DD]">
                    {newsletterData.items.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-[#566A62]">
                          {tabBusy ? 'Loading subscribers…' : 'No subscribers found.'}
                        </td>
                      </tr>
                    ) : (
                      newsletterData.items.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono text-[#172822]">{s.email}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              s.status === 'active'
                                ? 'bg-[#E6EFE9] text-[#123D36] border-[#C3D4C9]'
                                : 'bg-[#ECEAE4] text-[#455A52] border-[#D9D5CC]'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#455A52]">{s.source}</td>
                          <td className="py-3 px-4 text-[#566A62]">{fmtDate(s.subscribedAt)}</td>
                          <td className="py-3 px-4 text-[#566A62]">{fmtDate(s.unsubscribedAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Phase 19: Non-secret Communication Provider Status Tab */}
        {activeTab === 'comms' && (
          <section aria-label="Communication diagnostics" className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={loadCommsSettings}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#D9D5CC] bg-[#FFFDFA] text-xs font-semibold hover:bg-[#E6EFE9] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${tabBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                Refresh Status
              </button>
            </div>
            {!commsSettings ? (
              <p className="text-xs text-[#566A62]">{tabBusy ? 'Loading diagnostics…' : 'Diagnostics unavailable.'}</p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: `Email (${commsSettings.emailProvider})`, ok: commsSettings.emailConfigured, note: commsSettings.emailConfigured ? 'Credentials configured' : 'Set RESEND_API_KEY & NOTIFICATION_FROM_EMAIL' },
                    { label: `WhatsApp API (${commsSettings.whatsappApiProvider})`, ok: commsSettings.whatsappApiConfigured, note: commsSettings.whatsappApiConfigured ? 'Template API active' : 'Click-to-chat active; API optional' },
                    { label: 'WhatsApp Click-to-Chat', ok: commsSettings.clickToChatActive, note: 'Primary customer support link active' },
                    { label: 'Email Webhook (Svix)', ok: commsSettings.emailWebhookConfigured, note: commsSettings.emailWebhookConfigured ? 'Signed bounce/delivery sync active' : 'Set RESEND_WEBHOOK_SECRET' },
                    { label: 'WhatsApp Webhook', ok: commsSettings.whatsappWebhookConfigured, note: commsSettings.whatsappWebhookConfigured ? 'Challenge & HMAC sync active' : 'Set WHATSAPP_WEBHOOK_VERIFY_TOKEN & APP_SECRET' },
                    { label: 'Admin Alert Recipients', ok: commsSettings.adminRecipientsCount > 0, note: `${commsSettings.adminRecipientsCount} recipient(s) configured` },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#172822]">{item.label}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.ok ? 'bg-[#E6EFE9] text-[#123D36] border-[#C3D4C9]' : 'bg-[#FDF4E2] text-[#7D5211] border-[#E7BE7B]'
                        }`}>
                          {item.ok ? 'Configured' : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-[#566A62]">{item.note}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#123D36]">Notification Outbox Counts</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {Object.entries(commsSettings.notificationCounts || {}).map(([state, count]) => (
                      <div key={state} className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3 text-center">
                        <span className="block text-[10px] font-bold text-[#566A62]">{state}</span>
                        <span className="block text-xl font-bold text-[#123D36] mt-0.5">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        )}
      </main>

      {/* Individual Lead Detail Slide-Over */}
      {(selectedLead || detailLoading) && (
        <div className="fixed inset-0 z-[80] bg-[#0B2722]/60 flex justify-end" onClick={() => setSelectedLead(null)}>
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Lead details"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FFFDFA] h-full overflow-y-auto shadow-2xl border-l border-[#E4DFD5] p-6 space-y-6"
          >
            {detailLoading && !selectedLead ? (
              <p className="text-sm text-[#566A62] flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading lead…</p>
            ) : selectedLead && (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E4DFD5]">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#983E25]">{selectedLead.referenceId}</p>
                    <h2 className="text-xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                      {selectedLead.customer?.fullName}
                    </h2>
                    <span className={`mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_BADGE[selectedLead.status] || ''}`}>
                      {selectedLead.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <button type="button" onClick={() => setSelectedLead(null)} aria-label="Close lead details" className="w-10 h-10 rounded-full border border-[#D9D5CC] flex items-center justify-center cursor-pointer shrink-0">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {feedback && (
                  <p role="status" className="rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] px-3.5 py-2 text-xs font-semibold text-[#123D36]">
                    {feedback}
                  </p>
                )}

                {/* Quick contact actions */}
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <a href={`tel:${selectedLead.customer?.phone}`} className="px-3 py-1.5 rounded-full bg-[#E6EFE9] text-[#123D36] inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> {selectedLead.customer?.phone}
                  </a>
                  <a href={`mailto:${selectedLead.customer?.email}`} className="px-3 py-1.5 rounded-full bg-[#E6EFE9] text-[#123D36] inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {selectedLead.customer?.email}
                  </a>
                  <a
                    href={`https://wa.me/${formatWaDigits(selectedLead.customer?.whatsapp || selectedLead.customer?.phone)}?text=${encodeURIComponent(`Hello ${selectedLead.customer?.fullName || ''}, following up from Safar Hamara regarding inquiry ${selectedLead.referenceId}.`)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="px-3 py-1.5 rounded-full bg-[#1E5C45] text-white inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>

                {/* Trip Summary */}
                <dl className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-4 text-xs">
                  <div><dt className="font-bold text-[#566A62]">Type</dt><dd className="capitalize mt-0.5">{selectedLead.inquiryType}</dd></div>
                  <div><dt className="font-bold text-[#566A62]">Trip</dt><dd className="mt-0.5">{selectedLead.packageName || (selectedLead.destinationIds || []).join(', ') || 'General'}</dd></div>
                  <div><dt className="font-bold text-[#566A62]">Dates</dt><dd className="mt-0.5">{selectedLead.flexibleDates ? `Flexible ${selectedLead.travelDates?.approxMonth || ''}` : selectedLead.travelDates?.startDate || 'TBD'}</dd></div>
                  <div><dt className="font-bold text-[#566A62]">Travelers</dt><dd className="mt-0.5">{selectedLead.travelers?.adults}A, {selectedLead.travelers?.children}C ({selectedLead.travelers?.groupType})</dd></div>
                  <div><dt className="font-bold text-[#566A62]">Stay Pref</dt><dd className="mt-0.5">{selectedLead.accommodationPreferences?.category}</dd></div>
                  <div><dt className="font-bold text-[#566A62]">Transport</dt><dd className="mt-0.5">{selectedLead.transportPreferences?.vehicle}</dd></div>
                  <div className="col-span-2"><dt className="font-bold text-[#566A62]">Budget Preference</dt><dd className="mt-0.5">{selectedLead.budgetPreference?.mode}{selectedLead.budgetPreference?.amount ? ` · INR ${selectedLead.budgetPreference.amount}` : ''}</dd></div>
                  {selectedLead.specialRequirements?.notes && (
                    <div className="col-span-2"><dt className="font-bold text-[#566A62]">Customer Notes</dt><dd className="mt-0.5">{selectedLead.specialRequirements.notes}</dd></div>
                  )}
                </dl>

                {/* Status Transition */}
                <div className="space-y-2.5 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Update Status</h3>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional transition note…"
                    className="w-full min-h-[38px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    {allowedNextStatuses.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange(s)}
                        className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-[#123D36] text-[#123D36] hover:bg-[#123D36] hover:text-[#F8F5EF] disabled:opacity-50 cursor-pointer transition-colors"
                      >
                        → {s.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Assignment & Follow-Up */}
                <div className="space-y-2.5 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Assignment &amp; Follow-up</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select value={assignInput} onChange={(e) => setAssignInput(e.target.value)} className="min-h-[38px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs">
                      <option value="">Unassigned</option>
                      {staff.map((st) => <option key={st.id} value={st.id}>{st.fullName} ({st.role})</option>)}
                    </select>
                    <input type="date" value={followUpInput} onChange={(e) => setFollowUpInput(e.target.value)} className="min-h-[38px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs" />
                  </div>
                  <button type="button" disabled={actionBusy} onClick={handleAssignmentSave} className="min-h-[36px] px-4 rounded-full bg-[#123D36] text-[#F8F5EF] text-xs font-bold cursor-pointer">
                    Save Assignment
                  </button>
                </div>

                {/* Phase 19: Send Personalized Quotation */}
                <form onSubmit={handleSendQuotation} className="space-y-2.5 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#123D36]">Send Verified Quotation</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={quoteForm.priceDisplay}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, priceDisplay: e.target.value }))}
                      placeholder="Price (e.g. INR 42,500)"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <input
                      type="text"
                      value={quoteForm.taxes}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, taxes: e.target.value }))}
                      placeholder="Taxes / GST note"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <input
                      type="text"
                      value={quoteForm.validUntil}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, validUntil: e.target.value }))}
                      placeholder="Valid until"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={quoteForm.inclusions}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, inclusions: e.target.value }))}
                      placeholder="Inclusions"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <input
                      type="text"
                      value={quoteForm.exclusions}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, exclusions: e.target.value }))}
                      placeholder="Exclusions"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <input
                      type="text"
                      value={quoteForm.paymentTerms}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, paymentTerms: e.target.value }))}
                      placeholder="Payment terms"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <input
                      type="text"
                      value={quoteForm.cancellationTerms}
                      onChange={(e) => setQuoteForm((q) => ({ ...q, cancellationTerms: e.target.value }))}
                      placeholder="Cancellation terms"
                      className="min-h-[36px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={actionBusy || !quoteForm.priceDisplay.trim()}
                    className="min-h-[36px] px-4 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Queue / Send Quotation Email
                  </button>
                </form>

                {/* Phase 19: Communication History */}
                <div className="space-y-2 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Communication History</h3>
                  {(selectedLead.communications || []).length === 0 ? (
                    <p className="text-xs text-[#566A62]">No communication records yet.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {(selectedLead.communications || []).map((c) => (
                        <li key={c.id} className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-bold text-[#172822] block">{c.templateId || c.eventType}</span>
                            <span className="text-[11px] text-[#566A62] block truncate">
                              {c.channel} · {c.recipientType}{c.recipientRef ? ` (${c.recipientRef})` : ''} · attempts: {c.attemptCount || 0}
                            </span>
                            {c.errorCategory && (
                              <span className="text-[10px] font-mono text-[#983E25] block mt-0.5">{c.errorCategory}</span>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${DELIVERY_BADGE[String(c.status || '').toUpperCase()] || DELIVERY_BADGE.UNKNOWN}`}>
                              {String(c.status || 'PENDING').toUpperCase()}
                            </span>
                            <span className="block text-[10px] text-[#566A62] mt-1">{fmtDate(c.updatedAt || c.createdAt)}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Private Internal Notes */}
                <div className="space-y-2.5 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#983E25]">Internal Notes (Private — Staff Only)</h3>
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Log call outcome or quote draft note…"
                      className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-xs"
                    />
                    <button type="submit" disabled={actionBusy || !noteInput.trim()} className="min-h-[38px] px-4 rounded-xl bg-[#B64E32] text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer">
                      <Send className="w-3.5 h-3.5" /> Add
                    </button>
                  </form>
                  <ul className="space-y-2 text-xs">
                    {(selectedLead.notes || []).map((n) => (
                      <li key={n.id} className="rounded-xl bg-[#F9EFEA] border border-[#E5C9BC] p-3">
                        <p className="text-[#172822]">{n.body}</p>
                        <p className="text-[10px] text-[#566A62] mt-1">{n.authorName} · {fmtDate(n.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Audit Timeline */}
                <div className="space-y-2 pt-2 border-t border-[#E4DFD5]">
                  <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Activity Timeline</h3>
                  <ul className="space-y-2 text-xs text-[#455A52]">
                    {(selectedLead.activities || []).map((a) => (
                      <li key={a.id} className="border-l-2 border-[#C3D4C9] pl-3 py-0.5">
                        <span className="font-bold text-[#172822]">{a.activityType.replace(/_/g, ' ')}</span>
                        {a.previousStatus && a.newStatus ? ` (${a.previousStatus} → ${a.newStatus})` : ''}
                        {a.note ? ` — ${a.note}` : ''}
                        <span className="block text-[10px] text-[#566A62]">{a.actorName} · {fmtDate(a.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
