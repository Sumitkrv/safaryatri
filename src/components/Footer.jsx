/**
 * Footer.jsx — Phase 05 Pre-Footer Conversion Band & Redesigned Footer
 * Uses strictly verified business information, live routes, and computed catalog stats.
 * Unverified ratings, fake traveler counts, missing legal pages, and dummy "#" links are omitted.
 */

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Phone,
  Mail,
  MessageCircle,
  ArrowRight,
  Compass,
  MapPin,
  CalendarRange,
  Headphones,
  ChevronDown,
} from 'lucide-react';
import { BUSINESS, telHref, mailHref, whatsappHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import {
  LOGO_MARK_SRC,
  LOGO_ALT,
  getFooterSections,
  getPlanTripHref,
} from '../config/navigation.js';
import { getCatalogStats } from '../data/travelCatalog.js';
import { subscribeNewsletter, isBackendApiEnabled } from '../services/inquiryService.js';
import { validateEmail } from '../utils/validation.js';

const footerSections = getFooterSections();
const stats = getCatalogStats();

const SERVICE_PILLARS = [
  {
    icon: Compass,
    title: `${stats.totalStates} States & ${stats.totalUnionTerritories} UTs`,
    desc: 'All-India regional coverage',
  },
  {
    icon: MapPin,
    title: `${stats.totalCities} Locations · ${stats.totalPlaces} Places`,
    desc: 'Structured destination guide',
  },
  {
    icon: CalendarRange,
    title: 'Custom Itinerary Builder',
    desc: 'Pick attractions & plan directly',
  },
  {
    icon: Headphones,
    title: 'Direct Human Support',
    desc: 'Phone, WhatsApp & email inquiries',
  },
];

export default function Footer({ showPreFooter = true }) {
  const { pathname } = useLocation();
  const [openSection, setOpenSection] = useState(null);
  const [nlEmail, setNlEmail] = useState('');
  const [nlConsent, setNlConsent] = useState(false);
  const [nlBotcheck, setNlBotcheck] = useState('');
  const [nlBusy, setNlBusy] = useState(false);
  const [nlStatus, setNlStatus] = useState(null);
  const planTripHref = getPlanTripHref(pathname);
  const newsletterApiReady = isBackendApiEnabled();

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (nlBusy) return;
    const emailErr = validateEmail(nlEmail);
    if (emailErr) {
      setNlStatus({ kind: 'error', message: emailErr });
      return;
    }
    if (!nlConsent) {
      setNlStatus({ kind: 'error', message: 'Please confirm you want to receive travel updates.' });
      return;
    }
    setNlBusy(true);
    setNlStatus(null);
    try {
      const res = await subscribeNewsletter({
        email: nlEmail.trim(),
        consent: true,
        source: 'footer',
        botcheck: nlBotcheck,
      });
      if (res.duplicate) {
        setNlStatus({ kind: 'info', message: 'This email is already subscribed.' });
      } else if (res.emailDeliveryConfigured === false) {
        setNlStatus({
          kind: 'success',
          message: 'Saved your subscription. Welcome emails await email provider setup.',
        });
      } else {
        setNlStatus({
          kind: 'success',
          message: 'Subscribed. You can unsubscribe anytime via the link in our emails.',
        });
      }
      setNlEmail('');
      setNlConsent(false);
    } catch (err) {
      setNlStatus({
        kind: 'error',
        message: err?.userMessage || err?.message || 'Unable to subscribe right now. Please try again later.',
      });
    } finally {
      setNlBusy(false);
    }
  };

  return (
    <div className="w-full">
      {/* ── Pre-Footer Conversion Band ── */}
      {showPreFooter && (
      <section className="bg-[#123D36] text-[#F8F5EF] border-t border-[#E7BE7B]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 md:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="type-eyebrow text-[#E7BE7B] mb-2.5">Start Planning</p>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#F8F5EF] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Your next journey starts here.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D6E4DB] leading-relaxed">
              Share your dates, destinations, or ideas — our team prepares a custom itinerary and follows up directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <Link
              to={planTripHref}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] active:bg-[#84331D] text-white text-sm font-bold transition-colors shadow-[0_8px_22px_-6px_rgba(11,39,34,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
            >
              Plan My Trip <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full border border-[#E7BE7B]/45 text-[#F8F5EF] hover:bg-[#F8F5EF]/10 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
            >
              <Phone className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
              Speak to a Travel Expert
            </a>
            <a
              href={whatsappHref('Hi Safar Hamara, I would like some trip ideas.')}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Message Safar Hamara on WhatsApp"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-[#1E5C45] hover:bg-[#174936] border border-[#E7BE7B]/25 text-[#F8F5EF] text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
            >
              <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
      )}

      {/* ── Main Footer ── */}
      <footer className="bg-[#0B2722] text-[#F8F5EF] pt-14 pb-20 sm:pb-8 border-t border-[#1E4F46]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Brand + Navigation Hierarchy */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-12">
            {/* Section A — Brand */}
            <div className="md:col-span-4 space-y-5">
              <Link to={ROUTES.HOME} className="flex items-center gap-3 w-fit group">
                <img
                  src={LOGO_MARK_SRC}
                  alt={LOGO_ALT}
                  width="46"
                  height="46"
                  className="w-12 h-12 rounded-full bg-white p-0.5 object-contain border border-[#E7BE7B]/55"
                />
                <div className="flex flex-col leading-none gap-1">
                  <span
                    className="font-bold text-xl text-[#F8F5EF]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Safar Hamara
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#E7BE7B]">
                    Travel Agency
                  </span>
                </div>
              </Link>

              <p className="text-[#D6E4DB]/85 text-sm leading-relaxed max-w-xs">
                Independent India travel planning across sacred valleys, heritage cities, hill stations, and coastal escapes.
              </p>

              <div className="space-y-2.5 text-sm">
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors w-fit"
                >
                  <Phone className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                  {BUSINESS.phoneDisplay}
                </a>
                <a
                  href={mailHref}
                  className="flex items-center gap-2.5 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors w-fit"
                >
                  <Mail className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                  {BUSINESS.email}
                </a>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-2.5 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors w-fit"
                >
                  <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                  WhatsApp Chat
                </a>
              </div>
            </div>

            {/* Sections B–E — Collapsible on mobile (<640px), expanded on sm+ */}
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 sm:gap-8 divide-y sm:divide-y-0 divide-[#1E4F46] border-t border-b sm:border-0 border-[#1E4F46]">
              {footerSections.map((section) => {
                const isOpen = openSection === section.id;
                return (
                  <div key={section.id} className="py-3 sm:py-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenSection(isOpen ? null : section.id)}
                      className="w-full sm:hidden flex items-center justify-between py-2 text-left text-xs font-bold uppercase tracking-[0.14em] text-[#E7BE7B] cursor-pointer"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    <h3 className="hidden sm:block text-xs font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-4">
                      {section.title}
                    </h3>

                    <div className={`${isOpen ? 'block pb-2' : 'hidden'} sm:block`}>
                      <ul className="space-y-2.5 pt-2 sm:pt-0">
                        {section.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              to={link.to}
                              className="text-sm text-[#D6E4DB] hover:text-[#F8F5EF] transition-colors inline-flex items-center gap-2 group"
                            >
                              <span
                                className="w-0 group-hover:w-2 h-px bg-[#E7BE7B] transition-all duration-200"
                                aria-hidden="true"
                              />
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Newsletter Subscription Band (Phase 19 preserved with explicit consent) ── */}
          <div className="border-t border-[#1E4F46] py-7">
            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:items-center"
            >
              <div className="lg:col-span-5 space-y-1">
                <label htmlFor="footer-newsletter-email" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#E7BE7B]">
                  Travel Notes Newsletter
                </label>
                <p className="text-xs text-[#D6E4DB]/80">
                  Occasional seasonal India travel notes — unsubscribe anytime.
                </p>
              </div>
              <div className="lg:col-span-7 space-y-2">
                <input
                  id="footer-nl-botcheck"
                  name="botcheck"
                  type="text"
                  value={nlBotcheck}
                  onChange={(e) => setNlBotcheck(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    autoComplete="email"
                    value={nlEmail}
                    onChange={(e) => setNlEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 min-h-[42px] px-3.5 rounded-lg bg-[#123D36] border border-[#25574E] text-xs text-[#F8F5EF] placeholder:text-[#D6E4DB]/55 focus:outline-none focus:border-[#E7BE7B]"
                  />
                  <button
                    type="submit"
                    disabled={nlBusy}
                    className="min-h-[42px] px-6 rounded-lg bg-[#B64E32] hover:bg-[#9B3F26] text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
                  >
                    {nlBusy ? 'Subscribing…' : 'Subscribe'}
                  </button>
                </div>
                <label htmlFor="footer-newsletter-consent" className="flex items-start gap-2 text-[11px] text-[#D6E4DB]/80 cursor-pointer leading-snug">
                  <input
                    id="footer-newsletter-consent"
                    type="checkbox"
                    checked={nlConsent}
                    onChange={(e) => setNlConsent(e.target.checked)}
                    className="mt-0.5 accent-[#E7BE7B] shrink-0"
                  />
                  <span>I agree to receive occasional India travel updates (unsubscribe anytime).</span>
                </label>
                {!newsletterApiReady && !nlStatus && (
                  <p className="text-[11px] text-[#D6E4DB]/65 leading-snug">
                    Email sign-up connects once the backend API is enabled on this host.
                  </p>
                )}
                {nlStatus && (
                  <p
                    role={nlStatus.kind === 'error' ? 'alert' : 'status'}
                    className={`text-[11px] font-medium leading-snug ${
                      nlStatus.kind === 'error'
                        ? 'text-[#FFD0CC]'
                        : nlStatus.kind === 'success'
                          ? 'text-[#E7BE7B]'
                          : 'text-[#D6E4DB]'
                    }`}
                  >
                    {nlStatus.message}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* ── Factual Service Pillars (Zero Unverified Ratings/Counts) ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-b border-[#1E4F46] py-8 mb-8">
            {SERVICE_PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#123D36] border border-[#25574E] flex items-center justify-center shrink-0 text-[#E7BE7B]">
                  <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F8F5EF]">{title}</p>
                  <p className="text-xs text-[#D6E4DB]/75 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Bottom Bar ── */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D6E4DB]/80 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to={ROUTES.PHOTO_CREDITS} className="underline underline-offset-2 hover:text-[#F8F5EF]">
                Photo credits
              </Link>
              <Link to={ROUTES.PRIVACY} className="underline underline-offset-2 hover:text-[#F8F5EF]">
                Privacy (Draft)
              </Link>
              <Link to={ROUTES.TERMS} className="underline underline-offset-2 hover:text-[#F8F5EF]">
                Terms (Draft)
              </Link>
            </div>
            <p className="text-[#D6E4DB]/70">
              Policy pages are drafts pending owner &amp; legal approval.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
