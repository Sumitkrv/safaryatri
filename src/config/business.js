// Single source for business contact details, brand metadata, and unconfigured fields.
// Values marked null / empty array have NOT been confirmed by the owner yet and
// must never be fabricated or displayed as verified facts.
import { ENV } from './env.js';

const phoneDisplay = ENV.businessPhoneDisplay || '+91 96507 82439';
const phoneE164 = ENV.businessPhoneE164 || '+919650782439';
const email = ENV.businessEmail || 'safarhumara05@gmail.com';
const websiteUrl = ENV.siteUrl || 'https://safar-hamara-travel.vercel.app';
const websiteHost = websiteUrl.replace(/^https?:\/\//, '');

export const BUSINESS = {
  // Backward-compatible flat fields used across existing components & PDF export.
  name: 'Safar Hamara Travel Agency',
  shortName: 'Safar Hamara',
  tagline: 'Travel Agency',
  phoneDisplay,
  phoneE164,
  email,
  website: websiteHost,
  websiteUrl,

  // Structured identity & unconfigured fields (owner confirmation required before populating).
  legalName: null,
  registrationNumber: null,
  supportedRegions: ['India'],
  contact: {
    phoneDisplay,
    phoneE164,
    whatsappDisplay: phoneDisplay,
    whatsappE164: phoneE164,
    email,
  },
  // No office address is verified yet (SH-TRUST-08). Contact.jsx keeps its legacy
  // regional hub list flagged as unconfirmed until the owner verifies or replaces it.
  verifiedAddresses: [],
  socialProfiles: {
    whatsapp: `https://wa.me/${phoneE164.replace(/^\+/, '')}`,
    instagram: null,
    facebook: null,
    twitter: null,
    youtube: null,
  },
  operatingHours: null,
  responseExpectation: 'Our team aims to respond within 24 hours.',
  privacyNoticeUrl: null,
  termsUrl: null,
};

export const telHref = `tel:${BUSINESS.phoneE164}`;
export const mailHref = `mailto:${BUSINESS.email}`;
export const whatsappHref = (message) =>
  `https://wa.me/${BUSINESS.phoneE164.replace(/^\+/, '')}` +
  (message ? `?text=${encodeURIComponent(message)}` : '');

// Web3Forms access keys are designed to be public (they ship in the browser bundle).
// Override via VITE_WEB3FORMS_ACCESS_KEY in .env.local when needed.
export const WEB3FORMS_ACCESS_KEY = ENV.web3formsAccessKey;
