// FaqsPage.jsx — Phase 20 Searchable FAQ & Customer Support Hub.
// Uses centralized src/data/faqs.js and links directly to genuine support & policy routes.

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FileText,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { BUSINESS, mailHref, telHref, whatsappHref } from '../config/business.js';
import { ROUTES, buildInquiryUrl } from '../config/routes.js';
import { LEGAL_NAV_ITEMS } from '../data/legalPolicies.js';
import { Breadcrumbs } from '../components/ui/Overlays.jsx';
import { Container, Section, SectionHeader } from '../components/ui/Layout.jsx';
import FaqExplorer from '../components/institutional/FaqExplorer.jsx';

const SUPPORT_CHANNELS = Object.freeze([
  {
    icon: Compass,
    title: 'New Travel Inquiry',
    desc: 'Share destinations, dates, and preferences for a tailored proposal.',
    to: buildInquiryUrl({ type: 'general' }),
    cta: 'Start Inquiry',
  },
  {
    icon: FileText,
    title: 'Custom Itinerary Help',
    desc: 'Build a day-by-day draft across states and attractions.',
    to: ROUTES.PLAN_TRIP,
    cta: 'Open Builder',
  },
  {
    icon: ShieldAlert,
    title: 'Cancellation & Policies',
    desc: 'Review transparent inquiry rules and policy drafts.',
    to: ROUTES.CANCELLATION_POLICY,
    cta: 'View Drafts',
  },
  {
    icon: HelpCircle,
    title: 'Existing Inquiry / General',
    desc: `Reference your ID by phone, email, or WhatsApp.`,
    to: ROUTES.CONTACT,
    cta: 'Contact Team',
  },
]);

export default function FaqsPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'FAQs & Customer Support | Safar Hamara';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {/* ── Editorial Header Band ── */}
      <section className="bg-[#123D36] text-[#F8F5EF] pt-[calc(var(--nav-h)+2.5rem)] pb-16 border-b border-[#E7BE7B]/25">
        <Container className="space-y-6">
          <Breadcrumbs
            items={[
              { label: 'Home', href: ROUTES.HOME },
              { label: 'FAQs & Support' },
            ]}
            className="[&_ol]:text-[#D6E4DB] [&_a]:text-[#E7BE7B] [&_span[aria-current]]:text-[#F8F5EF]"
          />
          <div className="max-w-2xl space-y-4">
            <p className="type-eyebrow text-[#E7BE7B]">Help Center</p>
            <h1
              className="text-4xl sm:text-5xl font-bold leading-[1.1] tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Frequently Asked <span className="text-[#E7BE7B] italic">Questions</span>
            </h1>
            <p className="text-base text-[#D6E4DB] leading-relaxed">
              Clear, truthful answers about how Safar Hamara handles trip planning, quotations, customization, privacy, and support — with zero fine-print surprises.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-1 text-xs sm:text-sm font-semibold">
            <a
              href={telHref}
              className="min-h-[42px] px-4 rounded-full border border-[#E7BE7B]/45 text-[#F8F5EF] hover:bg-[#F8F5EF]/10 inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" /> {BUSINESS.phoneDisplay}
            </a>
            <a
              href={mailHref}
              className="min-h-[42px] px-4 rounded-full border border-[#E7BE7B]/45 text-[#F8F5EF] hover:bg-[#F8F5EF]/10 inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" /> {BUSINESS.email}
            </a>
            <a
              href={whatsappHref('Hello Safar Hamara, I need assistance with a travel inquiry.')}
              target="_blank"
              rel="noreferrer noopener"
              className="min-h-[42px] px-4 rounded-full bg-[#1E5C45] hover:bg-[#174936] text-[#F8F5EF] border border-[#E7BE7B]/30 inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" /> WhatsApp Chat
            </a>
          </div>
        </Container>
      </section>

      {/* ── Support Entry Points ── */}
      <Section tone="surface" spacing="md" className="border-b border-[#E4DFD5]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUPPORT_CHANNELS.map(({ icon: Icon, title, desc, to, cta }) => (
            <Link
              key={title}
              to={to}
              className="rounded-2xl bg-[#F8F5EF] hover:bg-[#E6EFE9] border border-[#E4DFD5] p-5 flex flex-col justify-between gap-4 transition-colors group"
            >
              <div className="space-y-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#123D36] text-[#E7BE7B] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2
                  className="text-lg font-bold text-[#172822]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {title}
                </h2>
                <p className="text-xs text-[#455A52] leading-relaxed">{desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D36] group-hover:text-[#983E25]">
                {cta} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ── Searchable FAQ Explorer ── */}
      <Section tone="ivory" spacing="lg">
        <SectionHeader
          eyebrow="Browse Topics"
          title="Find clear answers"
          accent="quickly."
          align="center"
        />
        <FaqExplorer />
      </Section>

      {/* ── Policy Links Strip ── */}
      <Section tone="sage" spacing="sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#983E25]">Policies &amp; Terms</p>
            <p className="text-sm text-[#455A52] mt-1">
              Draft policy documents transparently reflecting how inquiries, data, and bookings work.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LEGAL_NAV_ITEMS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#FFFDFA] border border-[#C3D4C9] text-xs font-semibold text-[#123D36] hover:bg-[#123D36] hover:text-[#F8F5EF] transition-colors inline-flex items-center"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
