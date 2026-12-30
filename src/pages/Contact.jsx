// Contact.jsx — Phase 17 Complete Brand-Aligned Contact & Unified Inquiry Page.
// Uses approved Forest Green, Warm Ivory, Champagne Gold, and Terracotta tokens with verified details only.

import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Clock, Compass, FileText, HelpCircle, Mail, MapPin, MessageCircle, Phone, ShieldAlert } from 'lucide-react';
import { resolveInquiry } from '../data/inquiryContext.js';
import { getCatalogStats } from '../data/travelCatalog.js';
import { BUSINESS, mailHref, telHref, whatsappHref } from '../config/business.js';
import { BANNER_IMAGE_MAP } from '../data/imageManifest.js';
import { ROUTES, buildInquiryUrl } from '../config/routes.js';
import { INQUIRY_TYPES } from '../domain/inquiryContract.js';
import { STORAGE_KEYS, readStorage } from '../services/storageService.js';
import { sanitizeDraft } from '../domain/itineraryBuilder.js';
import { travelCatalog } from '../data/travelCatalog.js';
import { CONTACT_FAQ_IDS, getFaqsByIds } from '../data/faqs.js';
import SafeImage from '../components/SafeImage.jsx';
import { Container, Section, SectionHeader } from '../components/ui/Layout.jsx';
import { Accordion } from '../components/ui/Overlays.jsx';
import UnifiedInquiryFlow from '../components/inquiry/UnifiedInquiryFlow.jsx';
import HowItWorksTimeline from '../components/institutional/HowItWorksTimeline.jsx';

const CONTACT_FAQS = Object.freeze(getFaqsByIds(CONTACT_FAQ_IDS));

const SUPPORT_QUICK_LINKS = Object.freeze([
  {
    icon: Compass,
    title: 'New Travel Inquiry',
    desc: 'Request a destination or custom trip quote.',
    href: '#inquiry-form-section',
    external: false,
  },
  {
    icon: FileText,
    title: 'Existing Inquiry Help',
    desc: 'Email or message with your SH-reference ID.',
    href: whatsappHref('Hello Safar Hamara, I am following up on an existing inquiry. Reference ID: [TBD]'),
    external: true,
  },
  {
    icon: HelpCircle,
    title: 'Searchable FAQs',
    desc: 'Check answers on pricing, stays & planning.',
    to: ROUTES.FAQS,
  },
  {
    icon: ShieldAlert,
    title: 'Policies & Cancellation',
    desc: 'Review draft booking & cancellation terms.',
    to: ROUTES.CANCELLATION_POLICY,
  },
]);

export default function Contact() {
  const location = useLocation();
  const stats = useMemo(() => getCatalogStats(), []);
  const context = useMemo(() => resolveInquiry(location.search), [location.search]);

  const customDraft = useMemo(() => {
    if (context.type !== INQUIRY_TYPES.CUSTOM) return null;
    const saved = readStorage(STORAGE_KEYS.ITINERARY_DRAFT, null);
    if (!saved) return null;
    return sanitizeDraft(saved, {
      attractionsById: travelCatalog.attractionsById,
      citiesById: travelCatalog.citiesById,
      statesById: travelCatalog.statesById,
    });
  }, [context.type]);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Contact & Trip Inquiry | Safar Hamara';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {/* ── Hero Banner ── */}
      <section className="relative pt-[calc(var(--nav-h)+2.5rem)] pb-16 sm:pb-20 overflow-hidden bg-[#0B2722] border-b border-[#E7BE7B]/25">
        <SafeImage
          src={BANNER_IMAGE_MAP.contact}
          alt="Sandstone heritage courtyard doorway lit by a warm brass lantern"
          loading="eager"
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(11,39,34,0.94) 0%, rgba(18,61,54,0.72) 55%, rgba(11,39,34,0.78) 100%)',
          }}
        />

        <Container className="relative z-10 text-center max-w-3xl space-y-5">
          <span className="inline-block bg-[#123D36]/85 border border-[#E7BE7B]/45 text-[#E7BE7B] text-[11px] font-bold tracking-[0.18em] px-4 py-1.5 rounded-full uppercase">
            Direct India Travel Planning
          </span>
          <h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight text-[#F8F5EF]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Let&apos;s Coordinate Your{' '}
            <span className="text-[#E7BE7B] italic">Next Journey</span>
          </h1>
          <p className="text-[#D6E4DB] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Connect directly with our team for custom itineraries, package quotations, or a 1-on-1 travel consultation across {stats.totalStates} states and {stats.totalUnionTerritories} Union Territories.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="#inquiry-form-section"
              className="min-h-[46px] px-7 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              Start Your Inquiry <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappHref('Hi Safar Hamara, I would like help planning a trip across India.')}
              target="_blank"
              rel="noreferrer noopener"
              className="min-h-[46px] px-7 rounded-full bg-[#F8F5EF]/10 hover:bg-[#F8F5EF]/20 border border-[#E7BE7B]/45 text-[#F8F5EF] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
              WhatsApp Us
            </a>
          </div>
        </Container>
      </section>

      {/* ── Verified Direct Contact Channels (No unverified stats or office addresses) ── */}
      <Container className="-mt-7 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#FFFDFA] rounded-2xl border border-[#E4DFD5] p-5 sm:p-6 shadow-[0_14px_34px_-14px_rgba(11,39,34,0.14)]">
          <a href={telHref} className="flex items-start gap-3 group">
            <span className="w-10 h-10 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#566A62]">Telephone</span>
              <span className="text-sm font-bold text-[#172822] group-hover:text-[#123D36]">{BUSINESS.phoneDisplay}</span>
            </div>
          </a>

          <a href={mailHref} className="flex items-start gap-3 group min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#566A62]">Email</span>
              <span className="text-sm font-bold text-[#172822] group-hover:text-[#123D36] break-all">{BUSINESS.email}</span>
            </div>
          </a>

          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#566A62]">Response Target</span>
              <span className="text-sm font-bold text-[#172822]">Within 24 hours</span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#566A62]">Coverage</span>
              <span className="text-sm font-bold text-[#172822]">{stats.totalStates} States &amp; {stats.totalUnionTerritories} UTs</span>
            </div>
          </div>
        </div>

        {/* Support Quick-Navigation Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          {SUPPORT_QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            const inner = (
              <>
                <Icon className="w-4 h-4 text-[#B64E32] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-[#123D36]">{item.title}</span>
                  <span className="block text-[11px] text-[#566A62] mt-0.5">{item.desc}</span>
                </div>
              </>
            );
            const cls = 'rounded-xl bg-[#FFFDFA] hover:bg-[#E6EFE9] border border-[#E4DFD5] px-4 py-3 flex items-start gap-3 transition-colors';
            if (item.to) return <Link key={item.title} to={item.to} className={cls}>{inner}</Link>;
            return (
              <a
                key={item.title}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noreferrer noopener' : undefined}
                className={cls}
              >
                {inner}
              </a>
            );
          })}
        </div>
      </Container>

      {/* ── Unified 5-Step Inquiry Experience ── */}
      <Section id="inquiry-form-section" tone="ivory" spacing="lg" className="scroll-mt-24">
        {context.unknown && (
          <div className="mb-6 rounded-xl bg-[#F9EFEA] border border-[#E5C9BC] px-4 py-3 text-xs font-semibold text-[#983E25]">
            We could not match the package or destination link you followed. Please select your trip type below, or browse{' '}
            <Link to={ROUTES.PACKAGES} className="underline">Tour Packages</Link>.
          </div>
        )}
        <UnifiedInquiryFlow
          key={location.search}
          initialContext={context}
          sourcePage={location.pathname}
          lockType={false}
          customDraft={customDraft}
        />

        {/* Office Address & Map Honesty Notice (Omitted until verified in BUSINESS.verifiedAddresses) */}
        <div className="mt-8 rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#455A52]">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#172822]">Office location &amp; hours:</strong>{' '}
              {BUSINESS.verifiedAddresses.length > 0
                ? BUSINESS.verifiedAddresses.join(' · ')
                : 'A verified physical office address and walk-in operating hours are pending confirmation by the business owner. We intentionally omit placeholder addresses and unverified maps.'}
            </p>
          </div>
          <Link
            to={buildInquiryUrl({ type: 'consultation' })}
            className="text-xs font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Request Consultation →
          </Link>
        </div>
      </Section>

      {/* ── What Happens Next ── */}
      <Section tone="surface" spacing="md" className="border-t border-[#E4DFD5]">
        <SectionHeader
          eyebrow="Next Steps"
          title="What happens after you"
          accent="reach out."
          align="center"
        />
        <HowItWorksTimeline compact />
      </Section>

      {/* ── Honest Inquiry FAQs ── */}
      <Section tone="sage" spacing="md">
        <SectionHeader
          eyebrow="Helpful Answers"
          title="Before you"
          accent="submit."
          align="center"
        />
        <div className="max-w-3xl mx-auto space-y-6">
          <Accordion items={CONTACT_FAQS} defaultOpenIndex={0} />
          <div className="text-center">
            <Link
              to={ROUTES.FAQS}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-4"
            >
              Browse all FAQs &amp; support topics <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
