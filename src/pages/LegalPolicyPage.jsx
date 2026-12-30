// LegalPolicyPage.jsx — Phase 20 Shared Legal & Policy Document Layout.
// Transparently labels unapproved legal/business clauses as DRAFT pending owner & counsel review.

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Mail, Phone, MessageCircle } from 'lucide-react';
import { LEGAL_NAV_ITEMS, getLegalPolicy } from '../data/legalPolicies.js';
import { BUSINESS, mailHref, telHref, whatsappHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import { Breadcrumbs } from '../components/ui/Overlays.jsx';
import { Container, Section } from '../components/ui/Layout.jsx';

export default function LegalPolicyPage({ policyKey }) {
  const policy = getLegalPolicy(policyKey);

  useEffect(() => {
    const prev = document.title;
    document.title = policy ? `${policy.title} | Safar Hamara` : 'Policy | Safar Hamara';
    return () => { document.title = prev; };
  }, [policy]);

  if (!policy) return null;

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {/* ── Policy Header ── */}
      <section className="bg-[#123D36] text-[#F8F5EF] pt-[calc(var(--nav-h)+2.5rem)] pb-12 border-b border-[#E7BE7B]/25">
        <Container className="space-y-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: ROUTES.HOME },
              { label: 'Policies' },
              { label: policy.title },
            ]}
            className="[&_ol]:text-[#D6E4DB] [&_a]:text-[#E7BE7B] [&_span[aria-current]]:text-[#F8F5EF]"
          />
          <p className="type-eyebrow text-[#E7BE7B]">{policy.eyebrow}</p>
          <h1
            className="text-3xl sm:text-5xl font-bold tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {policy.title}
          </h1>
          <p className="text-sm sm:text-base text-[#D6E4DB] max-w-2xl leading-relaxed">
            {policy.shortDesc}
          </p>
          <p className="text-xs text-[#E7BE7B] font-semibold">
            Last updated: {policy.lastUpdated} · Status: Draft pending owner &amp; legal review
          </p>
        </Container>
      </section>

      <Section tone="ivory" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-28">
            <nav aria-label="Policy documents" className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7E5D1D] px-2 pb-1">
                All Policies
              </p>
              {LEGAL_NAV_ITEMS.map((item) => {
                const active = item.id === policy.id;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#123D36] text-[#F8F5EF]'
                        : 'text-[#455A52] hover:bg-[#E6EFE9] hover:text-[#123D36]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <nav aria-label="On this page" className="hidden lg:block rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#566A62] px-2 pb-1">
                Sections
              </p>
              {policy.sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block px-2 py-1.5 text-xs text-[#455A52] hover:text-[#123D36] underline-offset-2 hover:underline"
                >
                  {sec.heading}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main Policy Body */}
          <article className="lg:col-span-9 space-y-8 max-w-3xl">
            {/* Explicit Draft Notice Banner */}
            <div
              role="note"
              className="rounded-2xl bg-[#FDF4E2] border border-[#E7BE7B] p-5 flex items-start gap-3.5 text-[#5A3A09]"
            >
              <AlertTriangle className="w-5 h-5 text-[#986416] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                <p className="font-bold">
                  Draft Notice — Pending Business Owner &amp; Legal Approval
                </p>
                <p>
                  This page accurately documents current website behavior and omits unverified legal promises. It should NOT be treated as a finalized, legally approved policy until the following items are confirmed:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {policy.pendingItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {policy.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-3 pb-6 border-b border-[#E4DFD5] last:border-b-0">
                <h2
                  className="text-xl sm:text-2xl font-bold text-[#172822]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-[15px] text-[#455A52] leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.list && (
                  <ul className="list-disc pl-5 space-y-2 text-sm text-[#455A52] leading-relaxed pt-1">
                    {sec.list.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Verified Contact Box */}
            <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-6 space-y-4">
              <h2
                className="text-lg font-bold text-[#123D36]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {policy.id === 'privacy' ? 'Questions or Privacy Requests' : 'Questions About This Policy'}
              </h2>
              <p className="text-xs sm:text-sm text-[#455A52]">
                Contact {BUSINESS.name} directly using our verified channels below:
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <a href={telHref} className="min-h-[40px] px-4 rounded-full bg-[#E6EFE9] text-[#123D36] inline-flex items-center gap-1.5 hover:bg-[#D6E4DB]">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" /> {BUSINESS.phoneDisplay}
                </a>
                <a href={mailHref} className="min-h-[40px] px-4 rounded-full bg-[#E6EFE9] text-[#123D36] inline-flex items-center gap-1.5 hover:bg-[#D6E4DB]">
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" /> {BUSINESS.email}
                </a>
                <a
                  href={whatsappHref(`Hello Safar Hamara, I have a question about your ${policy.title}.`)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="min-h-[40px] px-4 rounded-full bg-[#1E5C45] text-white inline-flex items-center gap-1.5 hover:bg-[#174936]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" /> WhatsApp
                </a>
              </div>
            </div>
          </article>
        </div>
      </Section>
    </div>
  );
}
