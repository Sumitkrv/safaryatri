// Centralized Single Source of Truth for Safar Hamara FAQs (Phase 20).
// Every answer reflects verified business capabilities and honest current policies.
// Zero invented refund percentages, advance payment terms, insurance guarantees, or 24/7 claims.

import { BUSINESS } from '../config/business.js';

export const FAQ_CATEGORIES = Object.freeze([
  { id: 'all', label: 'All Topics' },
  { id: 'general', label: 'General Travel Inquiries' },
  { id: 'packages', label: 'Tour Packages' },
  { id: 'itineraries', label: 'Personalized Itineraries' },
  { id: 'booking', label: 'Booking Process' },
  { id: 'payments', label: 'Payments' },
  { id: 'accommodation', label: 'Accommodation' },
  { id: 'transportation', label: 'Transportation' },
  { id: 'cancellation', label: 'Cancellation & Refunds' },
  { id: 'family', label: 'Family Travel' },
  { id: 'group', label: 'Group Travel' },
  { id: 'support', label: 'Customer Support' },
]);

export const ALL_FAQS = Object.freeze([
  // General Travel Inquiries
  {
    id: 'faq-plan',
    category: 'general',
    question: 'How do I plan a customized trip with Safar Hamara?',
    answer:
      'Explore states and cities in our Explore India guide, select the attractions you would like to visit, and share your travel dates, group size, and preferences using the inquiry form. Our team reviews your request and follows up directly to help shape the itinerary.',
  },
  {
    id: 'faq-regions',
    category: 'general',
    question: 'Which regions of India does Safar Hamara cover?',
    answer:
      'Our travel guide spans all 28 Indian states and 8 Union Territories, including popular destinations across North, South, West, East, Northeast India, and island territories. Availability of stays and routes is confirmed directly when preparing your quotation.',
  },
  {
    id: 'faq-quote',
    category: 'general',
    question: 'How do I receive a quotation for my trip?',
    answer: `Submit an inquiry for a destination, package, or custom plan. Because stays, transport, and seasonality vary, we do not show instant automated prices — ${BUSINESS.responseExpectation.charAt(0).toLowerCase()}${BUSINESS.responseExpectation.slice(1)}`,
  },

  // Tour Packages
  {
    id: 'faq-customizable',
    category: 'packages',
    question: 'Are the listed travel packages customizable?',
    answer:
      'Yes. Curated packages such as the Royal Rajasthan Circuit, Kerala Backwater Bliss, and Goa Beach Escape serve as starting points. You can request changes to duration, stays, transport, or sightseeing when you submit your inquiry.',
  },
  {
    id: 'faq-pkg-prices',
    category: 'packages',
    question: 'Why do tour packages show "Request a Quote" instead of fixed prices?',
    answer:
      'Hotel rates, peak-season surcharges, vehicle selection, and room sharing fluctuate throughout the year. Issuing a tailored quotation ensures you see accurate written pricing for your exact travel dates and group size.',
  },
  {
    id: 'faq-inclusions',
    category: 'packages',
    question: 'How can I verify what is included and excluded in a package?',
    answer:
      'Each package detail page outlines its general inclusions and exclusions clearly. Final confirmed inclusions, taxes, entry fees, and any optional add-ons are itemized in writing inside your personalized quotation before you confirm.',
  },

  // Personalized Itineraries
  {
    id: 'faq-attractions',
    category: 'itineraries',
    question: 'Can I choose specific cities and attractions for my itinerary?',
    answer:
      'Yes. Open Explore India, pick any state and city, and add individual places to your trip list. You can download a PDF summary of your selections and pass that exact list straight into an inquiry.',
  },
  {
    id: 'faq-draft-save',
    category: 'itineraries',
    question: 'Is my custom itinerary draft saved if I leave the page?',
    answer:
      'Yes, drafts created in the Custom Itinerary Builder are saved locally in your browser storage without requiring an account. You can export your plan as a PDF or submit it directly to our team as an inquiry.',
  },
  {
    id: 'faq-pace',
    category: 'itineraries',
    question: 'Can I adjust travel pace or reorder sightseeing days?',
    answer:
      'Yes. Inside the itinerary builder you can add, remove, and reorder stops day by day before sending your draft. Our team can also advise on realistic driving distances and rest days when reviewing your plan.',
  },

  // Booking Process
  {
    id: 'cfaq-process',
    category: 'booking',
    question: 'How does the inquiry and quotation process work?',
    answer: `Submit your trip preferences using the inquiry or contact form. Our team reviews your request and replies directly with tailored itinerary options and pricing guidance. ${BUSINESS.responseExpectation}`,
  },
  {
    id: 'cfaq-booking',
    category: 'booking',
    question: 'Does submitting a form confirm a booking or take payment?',
    answer:
      'No. Submitting the form requests travel assistance or a personalized quotation only. No payment is collected online and no reservation is made until you review and confirm written terms directly with our team.',
  },
  {
    id: 'faq-confirmation',
    category: 'booking',
    question: 'When is a trip considered confirmed?',
    answer:
      'A trip is confirmed only after you receive and approve written itinerary terms, quotation pricing, cancellation rules, and formal booking confirmation directly from Safar Hamara.',
  },

  // Payments
  {
    id: 'faq-online-payment',
    category: 'payments',
    question: 'Does the website accept online card or UPI payments?',
    answer:
      'No. This website currently processes travel inquiries and quotation requests only — no online payment gateway is active on the site. Accepted payment methods, schedules, and tax details are shared in writing with your quotation.',
  },
  {
    id: 'faq-taxes',
    category: 'payments',
    question: 'Are GST and applicable taxes included in quotations?',
    answer:
      'Applicable taxes and any statutory charges are specified explicitly in your written quotation. Because tax treatment can vary by service component, please review the quotation breakdown before confirming.',
  },

  // Accommodation
  {
    id: 'faq-stays',
    category: 'accommodation',
    question: 'What types of accommodation can I request?',
    answer:
      'When submitting an inquiry, you can share your preferred stay category — such as budget stays, boutique/3-star, 4-star comfort, 5-star luxury, or heritage properties. Specific properties and meal plans are confirmed based on live availability in your quotation.',
  },
  {
    id: 'faq-rooming',
    category: 'accommodation',
    question: 'Can I request connecting rooms, extra beds, or specific dietary preferences?',
    answer:
      'Yes. Mention rooming needs or dietary notes in the special requirements field of your inquiry form. Availability is verified directly with properties before confirmation.',
  },

  // Transportation
  {
    id: 'faq-transport',
    category: 'transportation',
    question: 'What transportation options can be arranged?',
    answer:
      'You can indicate preferences such as sedan, SUV/MUV, tempo traveller, or self-arranged transit in the inquiry form. Route feasibility, pickup points, tolls, parking, and driver allowances are clarified in your quotation.',
  },
  {
    id: 'faq-flights',
    category: 'transportation',
    question: 'Are flights or train tickets included by default?',
    answer:
      'Unless explicitly stated in your written quotation, intercity flights and train tickets are excluded by default so you retain flexibility to book from your preferred departure city. Mention if you want assistance reviewing travel options.',
  },

  // Cancellation & Refunds
  {
    id: 'faq-terms',
    category: 'cancellation',
    question: 'Where can I review payment, cancellation, and refund terms?',
    answer:
      'Exact payment schedules, cancellation windows, and refund conditions depend on the chosen properties, transport, and travel season. Review our draft Cancellation Policy and Refund Policy pages for overview context, and always request final written terms before confirming any booking.',
  },
  {
    id: 'faq-cancel-inquiry',
    category: 'cancellation',
    question: 'Is there any fee to withdraw an inquiry before booking?',
    answer:
      'No. Sending an inquiry or requesting a quotation creates no payment obligation and no reservation, so you may pause or withdraw your request at any time prior to confirmation.',
  },
  {
    id: 'faq-refund-timeline',
    category: 'cancellation',
    question: 'How long do refunds take after a confirmed booking is cancelled?',
    answer:
      'Standardized refund percentages and timelines are pending final business policy publication and depend on hotel, transport, and operator refund rules. Exact timelines will always be shared in writing before you confirm a booking.',
  },

  // Family Travel
  {
    id: 'faq-family',
    category: 'family',
    question: 'Can you plan trips suitable for families with children or senior travelers?',
    answer:
      'Yes. Share traveler counts (including children), preferred pace, and mobility or comfort notes in your inquiry. Our team can structure shorter daily drives, relaxed schedules, and appropriate stay options for review.',
  },

  // Group Travel
  {
    id: 'faq-group',
    category: 'group',
    question: 'Do you handle group, friends, or corporate travel inquiries?',
    answer:
      'Yes. Select "Friends / Group" or specify your group size (up to 50 travelers in the online form, or mention larger requirements in notes) to request tailored rooming and multi-vehicle transport planning.',
  },

  // Customer Support
  {
    id: 'faq-contact',
    category: 'support',
    question: 'How can I contact the travel team directly?',
    answer: `You can reach us by telephone at ${BUSINESS.phoneDisplay}, message us on WhatsApp, email ${BUSINESS.email}, or use the Contact page form. WhatsApp messages always let you review the text before sending.`,
  },
  {
    id: 'faq-support-hours',
    category: 'support',
    question: 'Do you offer 24/7 live chat support?',
    answer: `No automated live-chat bot or 24/7 hotline guarantee is advertised on this website. Inquiries are handled by real team members via phone, WhatsApp, and email — ${BUSINESS.responseExpectation.toLowerCase()}`,
  },
  {
    id: 'faq-existing-inquiry',
    category: 'support',
    question: 'How do I follow up on an existing inquiry?',
    answer: `Reply to your inquiry email, message us on WhatsApp, or call ${BUSINESS.phoneDisplay} with your inquiry reference ID (for example, SH-YYYY-XXXXXXXX) if you received one.`,
  },
]);

export function getFaqsByIds(ids) {
  const byId = new Map(ALL_FAQS.map((item) => [item.id, item]));
  return ids.map((id) => byId.get(id)).filter(Boolean);
}

export function filterFaqs({ category = 'all', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return ALL_FAQS.filter((item) => {
    if (category && category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    return `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(q);
  });
}

// Preserved 6-item Homepage FAQ slice (single source of truth).
export const HOME_FAQ_IDS = Object.freeze([
  'faq-plan',
  'faq-customizable',
  'faq-attractions',
  'faq-quote',
  'faq-contact',
  'faq-terms',
]);

// Preserved 4-item Contact FAQ slice (single source of truth).
export const CONTACT_FAQ_IDS = Object.freeze([
  'cfaq-process',
  'cfaq-booking',
  'faq-customizable',
  'faq-terms',
]);
