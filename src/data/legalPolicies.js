// Centralized Legal & Policy Document Registry (Phase 20).
// Every policy accurately reflects verified website behavior and clearly marks
// unapproved business terms / legal clauses as DRAFT pending owner & legal review.
// Zero invented cancellation fees, refund percentages, retention periods, or legal entity claims.

import { BUSINESS } from '../config/business.js';

export const POLICY_LAST_UPDATED = '2026-12-29';

export const LEGAL_NAV_ITEMS = Object.freeze([
  { id: 'privacy', label: 'Privacy Policy', to: '/privacy-policy' },
  { id: 'terms', label: 'Terms & Conditions', to: '/terms-of-service' },
  { id: 'booking', label: 'Booking Policy', to: '/booking-policy' },
  { id: 'cancellation', label: 'Cancellation Policy', to: '/cancellation-policy' },
  { id: 'refund', label: 'Refund Policy', to: '/refund-policy' },
  { id: 'cookies', label: 'Cookie & Storage Policy', to: '/cookie-policy' },
]);

export const LEGAL_POLICIES = Object.freeze({
  privacy: {
    id: 'privacy',
    eyebrow: 'Privacy & Data Handling',
    title: 'Privacy Policy',
    shortDesc: 'How Safar Hamara collects, processes, and protects information submitted through this website.',
    route: '/privacy-policy',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Registered legal entity name and physical postal address of the Data Fiduciary / Controller',
      'Formal data retention schedule and archival deletion timelines',
      'Designated Grievance Officer name, email, and response SLA (e.g. under applicable Indian data law)',
      'Legal review of cross-border processing disclosures for third-party cloud providers',
    ],
    sections: [
      {
        id: 'overview',
        heading: '1. Purpose and Scope',
        paragraphs: [
          `This draft Privacy Policy describes the actual data handling behavior of the ${BUSINESS.name} website (${BUSINESS.websiteUrl}). It is published as a transparent operational summary while formal legal review by the business owner and qualified legal counsel is completed.`,
        ],
      },
      {
        id: 'collected',
        heading: '2. Information We Collect',
        paragraphs: [
          'When you browse destinations, states, packages, or build a custom itinerary draft, no account registration is required and no personal data is sent to our servers solely from browsing.',
          'When you submit a travel inquiry or contact form, you voluntarily provide details such as your full name, telephone number, email address, optional WhatsApp number, departure city, trip preferences, travel dates, group size, accommodation/transport preferences, and any notes you choose to include.',
          'If you opt in to the footer newsletter using the unchecked consent checkbox, we collect your email address separately for occasional travel updates.',
        ],
      },
      {
        id: 'use-and-storage',
        heading: '3. How Information Is Used and Stored',
        paragraphs: [
          'Inquiry details are used exclusively to respond to your request, prepare tailored itineraries and quotations, and coordinate follow-up communication via your preferred channel (phone, email, or WhatsApp).',
          'Depending on deployment configuration, inquiries are persisted either via the site backend API (designed for PostgreSQL storage) or forwarded through Web3Forms (an external form-forwarding service) when the backend API is not active on a static host.',
          'Authorized staff access submitted inquiries inside a password-protected administrative console (/admin) using HttpOnly session cookies. Internal notes are never visible publicly.',
        ],
      },
      {
        id: 'communications',
        heading: '4. Email, WhatsApp, and Third-Party Services',
        paragraphs: [
          'Clicking any WhatsApp link opens WhatsApp directly with a pre-filled message that you review before sending. We do not place personal phone numbers, email addresses, or private notes inside outbound website WhatsApp links.',
          'Optional transactional email delivery (Resend) and official WhatsApp Cloud API adapters are supported by the backend architecture when configured by the business owner. No payment processor is currently integrated on this website.',
        ],
      },
      {
        id: 'cookies-analytics',
        heading: '5. Cookies, Local Storage, and Analytics',
        paragraphs: [
          'This website does not currently run advertising trackers, cross-site behavioral cookies, or third-party marketing pixels. Browser localStorage is used strictly for convenience features such as saved destination favorites and custom itinerary drafts.',
          'See the Cookie & Storage Policy for the exact technical inventory.',
        ],
      },
      {
        id: 'rights',
        heading: '6. Access, Correction, Unsubscribe, and Retention',
        paragraphs: [
          `Newsletter subscribers may unsubscribe at any time via the signed unsubscribe link included in confirmation emails (when email delivery is active) or by emailing ${BUSINESS.email}.`,
          `To request access to, correction of, or deletion of inquiry details you submitted, contact ${BUSINESS.email} or call ${BUSINESS.phoneDisplay}. Formal retention periods are pending owner approval.`,
        ],
      },
    ],
  },

  terms: {
    id: 'terms',
    eyebrow: 'Website Terms',
    title: 'Terms and Conditions',
    shortDesc: 'Conditions governing the use of Safar Hamara travel guides, planning tools, and inquiry forms.',
    route: '/terms-of-service',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Registered company name, incorporation details, and business registration numbers',
      'Governing law, court jurisdiction, and dispute resolution clauses',
      'Limitation of liability, force majeure, and third-party supplier indemnity language',
      'Final legal review prior to treating this document as binding',
    ],
    sections: [
      {
        id: 'informational',
        heading: '1. Informational Use of This Website',
        paragraphs: [
          `This website provides India travel discovery guides, sample curated packages, an interactive custom itinerary builder, and inquiry submission channels operated by ${BUSINESS.name}.`,
          'Travel suggestions, typical seasons, attraction descriptions, and sample durations are provided for planning reference only and may change due to weather, local regulations, restoration closures, or seasonal availability.',
        ],
      },
      {
        id: 'no-instant-booking',
        heading: '2. Inquiries Are Not Confirmed Bookings',
        paragraphs: [
          'Submitting a contact form, package request, destination inquiry, or custom itinerary draft does not create a confirmed reservation, guarantee room or vehicle availability, or lock in pricing.',
          'All commercial arrangements require a written quotation and explicit confirmation outside the website inquiry form.',
        ],
      },
      {
        id: 'intellectual-property',
        heading: '3. Content, Branding, and Photo Attribution',
        paragraphs: [
          'Safar Hamara brand assets, original copy, and generated editorial artwork belong to the business unless attributed otherwise. Open-license photographs sourced from Wikimedia Commons remain credited to their respective authors under their published licenses on the Photo Credits page (/photo-credits).',
        ],
      },
      {
        id: 'acceptable-use',
        heading: '4. Acceptable Use',
        paragraphs: [
          'You agree not to submit fraudulent, automated spam, abusive, or misleading inquiries, attempt unauthorized access to administrative endpoints, or interfere with website security controls.',
        ],
      },
      {
        id: 'third-party-links',
        heading: '5. External Links and Services',
        paragraphs: [
          'Links to WhatsApp, map directions, Wikimedia attribution pages, or external tourism references leave our website and are governed by their own privacy policies and terms.',
        ],
      },
      {
        id: 'contact',
        heading: '6. Questions About These Terms',
        paragraphs: [
          `For questions regarding website terms or commercial bookings, contact ${BUSINESS.email} or call ${BUSINESS.phoneDisplay}.`,
        ],
      },
    ],
  },

  booking: {
    id: 'booking',
    eyebrow: 'How Reservations Work',
    title: 'Booking Policy',
    shortDesc: 'Clear separation between browsing, submitting an inquiry, receiving a quotation, and confirming a trip.',
    route: '/booking-policy',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Official advance deposit rules and payment milestone schedule',
      'Minimum lead time required before departure for domestic bookings',
      'Accepted payment modes, invoice format, and tax/GST policy statement',
      'Passport/ID documentation checklist and voucher issuance timeline',
    ],
    sections: [
      {
        id: 'stages',
        heading: '1. Seven Distinct Stages From Inquiry to Travel',
        paragraphs: [
          'To keep every expectation transparent, Safar Hamara distinguishes clearly between the following stages:',
        ],
        list: [
          'Travel Inquiry: You submit dates, destination or package interest, group size, and preferences. No obligation or payment occurs.',
          'Quotation: Our team checks options and sends a written proposal detailing suggested stays, transport, inclusions, exclusions, taxes, and price validity.',
          'Booking Request: If the proposal fits, you request us to proceed and confirm traveler names and final requirements.',
          'Written Terms Review: Applicable advance payment rules, vendor cancellation windows, and refund conditions are shared in writing before money changes hands.',
          'Payment Arrangement: Payment instructions are issued directly outside the website inquiry form (this site does not collect card or UPI payments online).',
          'Booking Confirmation: A trip is confirmed ONLY after formal written confirmation is issued by Safar Hamara following supplier confirmation and agreed payment.',
          'Changes, Cancellation & Refund: Any post-confirmation changes follow the written terms attached to your specific booking.',
        ],
      },
      {
        id: 'pricing',
        heading: '2. Quotations and Pricing Validity',
        paragraphs: [
          'Package pages list "Request a Quote" rather than static checkout prices because hotel occupancy, transport availability, and seasonal tariffs fluctuate. Quotations remain valid only until the date stated in writing.',
        ],
      },
      {
        id: 'accuracy',
        heading: '3. Traveler Information Accuracy',
        paragraphs: [
          'Please verify spelling of traveler names, group counts, child ages, and travel dates before confirming any booking request, as suppliers may charge amendment fees for corrections.',
        ],
      },
    ],
  },

  cancellation: {
    id: 'cancellation',
    eyebrow: 'Policy Draft',
    title: 'Cancellation Policy',
    shortDesc: 'Overview of inquiry withdrawal versus confirmed booking cancellation terms pending final owner rules.',
    route: '/cancellation-policy',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Exact cancellation notice windows (e.g., 30 / 15 / 7 days prior to departure)',
      'Exact cancellation fee slabs or non-refundable deposit clauses',
      'Peak-season, festival, and blackout-date cancellation rules',
      'Force majeure, weather disruption, and supplier-initiated cancellation procedures',
    ],
    sections: [
      {
        id: 'before-booking',
        heading: '1. Cancelling an Inquiry or Quotation Request',
        paragraphs: [
          'Submitting an inquiry or receiving a quotation creates no booking and no financial obligation. You may withdraw or pause an inquiry at any time at zero cost prior to formal booking confirmation.',
        ],
      },
      {
        id: 'confirmed-bookings',
        heading: '2. Cancelling a Confirmed Booking',
        paragraphs: [
          'Safar Hamara does NOT publish fabricated flat cancellation percentages or invented notice deadlines on this website. Final cancellation terms depend on the specific hotels, houseboats, camps, vehicles, and travel season selected in your itinerary.',
          'Every confirmed booking must be preceded by written cancellation terms attached to your quotation so you know the exact rules before making any payment.',
        ],
      },
      {
        id: 'how-to-request',
        heading: '3. How to Submit a Cancellation Request',
        paragraphs: [
          `Once confirmed, any cancellation or modification request should be submitted in writing to ${BUSINESS.email} quoting your inquiry or booking reference ID, and followed up by phone or WhatsApp (${BUSINESS.phoneDisplay}) for urgent departure dates.`,
        ],
      },
    ],
  },

  refund: {
    id: 'refund',
    eyebrow: 'Policy Draft',
    title: 'Refund Policy',
    shortDesc: 'How refund eligibility and timelines are handled transparently pending owner policy approval.',
    route: '/refund-policy',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Approved refund eligibility rules and deduction formula for confirmed bookings',
      'Standardized refund processing timeline (business days) after supplier settlement',
      'Refund payout mode (bank transfer, original payment source, or optional travel credit)',
      'Treatment of non-refundable hotel/flight/permit components',
    ],
    sections: [
      {
        id: 'no-online-payments',
        heading: '1. No Online Payments Collected on This Website',
        paragraphs: [
          'This website does not integrate a payment gateway and collects zero online payments during browsing or inquiry submission. Therefore, no refund applies unless you have completed a confirmed off-site booking payment directly with Safar Hamara.',
        ],
      },
      {
        id: 'eligibility',
        heading: '2. Refund Eligibility for Confirmed Bookings',
        paragraphs: [
          'No guaranteed refund percentage or standardized processing duration is claimed here prior to business owner approval. Eligible refunds depend on the written booking terms issued before payment and the actual recoverable amounts from underlying properties, transport operators, and suppliers.',
        ],
      },
      {
        id: 'support',
        heading: '3. Refund Inquiries',
        paragraphs: [
          `For questions about refund terms before paying or to check an active booking request, contact ${BUSINESS.email} or call ${BUSINESS.phoneDisplay}.`,
        ],
      },
    ],
  },

  cookies: {
    id: 'cookies',
    eyebrow: 'Browser Storage',
    title: 'Cookie & Storage Policy',
    shortDesc: 'Exact technical inventory of cookies and browser localStorage used by this website.',
    route: '/cookie-policy',
    approvalStatus: 'draft_pending_review',
    lastUpdated: POLICY_LAST_UPDATED,
    pendingItems: [
      'Review and update this page before adding any analytics, chat widget, or advertising scripts',
      'Confirm whether a cookie consent banner is required if optional third-party cookies are introduced later',
    ],
    sections: [
      {
        id: 'summary',
        heading: '1. Minimal Storage Approach',
        paragraphs: [
          'Safar Hamara currently uses no advertising cookies, cross-site tracking pixels, or third-party analytics trackers on public pages.',
        ],
      },
      {
        id: 'inventory',
        heading: '2. Active Cookies and Browser Storage Keys',
        paragraphs: ['The following storage items reflect the actual source code of this application:'],
        list: [
          'sh_admin_session (HttpOnly, SameSite=Lax Cookie): Essential authentication cookie created strictly when authorized staff sign in to /admin/login. Never set for ordinary public visitors.',
          'sh_favorites (localStorage): Stores IDs of destinations you bookmark locally in your browser so your saved list persists across visits.',
          'sh_itinerary_draft (localStorage): Stores your custom day-wise itinerary draft (cities, attractions, notes — personal contact details are intentionally excluded).',
          'sh_selected_places (localStorage): Stores selected attraction IDs chosen in Explore India for PDF export or trip planning handoff.',
        ],
      },
      {
        id: 'manage',
        heading: '3. Managing or Clearing Browser Storage',
        paragraphs: [
          'You can clear saved favorites and drafts at any time through your browser site-data settings or by removing items directly inside the Explore India and Custom Itinerary Builder interfaces.',
        ],
      },
    ],
  },
});

export function getLegalPolicy(policyKey) {
  return LEGAL_POLICIES[policyKey] || null;
}
