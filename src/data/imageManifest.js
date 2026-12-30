// Canonical Local Visual Asset Manifest
// Single source of truth for self-hosted AVIF + JPEG photography.
// Every photo's author and licence is recorded in ./imageCredits.json (shown on /photo-credits).

import { CITY_IMAGE_SLUGS } from './imageKeys.js';

export const HERO_MEDIA = Object.freeze({
  mobile720: '/images/hero/hero-mobile-720.avif',
  mobile1080: '/images/hero/hero-mobile-1080.avif',
  avif960: '/images/hero/hero-india-960.avif',
  avif1600: '/images/hero/hero-india-1600.avif',
  avif1920: '/images/hero/hero-india-1920.avif',
  fallbackJpg: '/images/hero/hero-india-1280.jpg',
});

const local = (folder, key) => `/images/${folder}/${key}-960.jpg`;

export const STATE_IMAGE_MAP = Object.freeze({
  'Uttarakhand': local('states', 'uttarakhand'),
  'Himachal Pradesh': local('states', 'himachal-pradesh'),
  'Jammu & Kashmir': local('states', 'jammu-kashmir'),
  'Rajasthan': local('states', 'rajasthan'),
  'Uttar Pradesh': local('states', 'uttar-pradesh'),
  'Madhya Pradesh': local('states', 'madhya-pradesh'),
  'Haryana': local('states', 'haryana'),
  'Goa': local('states', 'goa'),
  'Kerala': local('states', 'kerala'),
  'Karnataka': local('states', 'karnataka'),
  'Tamil Nadu': local('states', 'tamil-nadu'),
  'Andhra Pradesh': local('states', 'andhra-pradesh'),
  'Telangana': local('states', 'telangana'),
  'Maharashtra': local('states', 'maharashtra'),
  'Gujarat': local('states', 'gujarat'),
  'Punjab': local('states', 'punjab'),
  'West Bengal': local('states', 'west-bengal'),
  'Bihar': local('states', 'bihar'),
  'Jharkhand': local('states', 'jharkhand'),
  'Odisha': local('states', 'odisha'),
  'Chhattisgarh': local('states', 'chhattisgarh'),
  'Assam': local('states', 'assam'),
  'Meghalaya': local('states', 'meghalaya'),
  'Sikkim': local('states', 'sikkim'),
  'Arunachal Pradesh': local('states', 'arunachal-pradesh'),
  'Nagaland': local('states', 'nagaland'),
  'Manipur': local('states', 'manipur'),
  'Mizoram': local('states', 'mizoram'),
  'Tripura': local('states', 'tripura'),
  // Phase 13 / Visual Transformation — 7 separated & added Union Territories (total 36)
  'Ladakh': local('states', 'ladakh'),
  'Chandigarh': local('states', 'chandigarh'),
  'Andaman and Nicobar Islands': local('states', 'andaman-and-nicobar-islands'),
  'Dadra and Nagar Haveli and Daman and Diu': local('states', 'dadra-and-nagar-haveli-and-daman-and-diu'),
  'Delhi': local('states', 'delhi'),
  'Lakshadweep': local('states', 'lakshadweep'),
  'Puducherry': local('states', 'puducherry'),
});

// Cities with their own photograph. A city not listed falls back to its state photo.
export const CITY_IMAGE_MAP = Object.freeze(
  Object.fromEntries(CITY_IMAGE_SLUGS.map((slug) => [slug, local('cities', slug)])),
);

export const DESTINATION_IMAGE_MAP = Object.freeze({
  ...CITY_IMAGE_MAP,
  varanasi: local('cities', 'varanasi-banaras'),
  agra: local('cities', 'agra'),
  goa: local('destinations', 'goa'),
  kerala: local('destinations', 'kerala'),
  andaman: local('destinations', 'andaman'),
});

const mapOf = (folder, keys) =>
  Object.freeze(Object.fromEntries(keys.map((key) => [key, local(folder, key)])));

export const PACKAGE_IMAGE_MAP = mapOf('packages', [
  'silver-getaway', 'gold-experience', 'platinum-journey', 'kerala-backwater-bliss',
  'himalayan-adventure-trek', 'kashmir-valley-tour', 'varanasi-spiritual-journey',
  'royal-rajasthan-circuit', 'goa-beach-escape', 'kerala-backwater-luxury-escape',
]);

export const EXPERIENCE_IMAGE_MAP = mapOf('experiences', [
  'heritage-culture', 'mountain-adventures', 'backwaters-nature', 'beach-holidays',
  'spiritual-journeys', 'romantic-escapes',
]);

export const GALLERY_IMAGE_MAP = mapOf('gallery', [
  'hampi-boulders', 'jodhpur-doorway', 'kathakali', 'pushkar-fair', 'tea-pickers', 'nubra-valley',
  'meenakshi-gopuram', 'chand-baori', 'phool', 'spice-market', 'peacock', 'dawn-himalaya',
]);

export const BANNER_IMAGE_MAP = mapOf('banners', [
  'home-cta', 'contact', 'explore-cta', 'destinations',
  'collection-himalaya', 'collection-royal', 'collection-spiritual',
]);

// Photos are already cropped to their focal point at build time, so no per-file overrides are needed.
export const IMAGE_FOCAL_POSITIONS = Object.freeze({});

export function resolveCityImage(citySlug, fallbackStateImage = '') {
  return DESTINATION_IMAGE_MAP[citySlug] || fallbackStateImage || '';
}

export const LOCAL_IMAGE_PATTERN =
  /^(\/images\/(?:states|cities|destinations|packages|experiences|gallery|banners)\/[a-z0-9-]+)-960\.jpg$/;

/**
 * Given a canonical local URL like `/images/states/kerala-960.jpg`,
 * returns responsive AVIF srcSet candidates (480w, 960w, 1600w) for `<picture>`.
 */
export function getResponsivePicture(src) {
  if (typeof src !== 'string') return null;
  const match = src.match(LOCAL_IMAGE_PATTERN);
  if (!match) return null;
  const base = match[1];
  return {
    avifSrcSet: `${base}-480.avif 480w, ${base}-960.avif 960w, ${base}-1600.avif 1600w`,
    fallbackSrc: src,
  };
}
