// Package records, deduplicated while preserving all existing slugs and exports.
// Note: Home and /packages still present different commercial tiers; the owner
// needs to reconcile the final product catalog (SH-HOME-03).
// Pricing, exclusions, and live availability are intentionally unconfigured.

import { PACKAGE_IMAGE_MAP } from './imageManifest.js';

const KERALA_BACKWATER_IMAGE = PACKAGE_IMAGE_MAP['kerala-backwater-bliss'];

// Shared definition eliminating duplicate kerala-backwater-bliss drift across addons & featuredPackages.
const keralaBackwaterBliss = {
  slug: 'kerala-backwater-bliss',
  name: 'Kerala Backwater Bliss',
  tripType: 'Nature Retreat',
  durationDays: 5,
  durationText: '5 Days / 4 Nights',
  duration: '5 Days / 4 Nights',
  image: KERALA_BACKWATER_IMAGE,
  img: KERALA_BACKWATER_IMAGE,
  destination: 'Kerala',
  destinationIds: ['dest:kerala', 'state:kerala'],
  style: 'Nature',
  badge: 'Bestseller',
  badgeClass: 'badge-new',
  features: ['Premium Houseboat', 'Ayurvedic Spa', 'Tea Garden Tour', 'Kathakali Show', 'All Meals Included'],
};

// Enhanced curations database (main /packages tiers)
export const packages = [
  {
    id: 1,
    slug: 'silver-getaway',
    name: 'Silver Getaway',
    image: PACKAGE_IMAGE_MAP['silver-getaway'],
    tripType: 'Weekend Escape',
    durationDays: 3,
    durationText: '3 Days / 2 Nights',
    tag: '⭐ Weekend Escape',
    tagClass: 'bg-slate-100 text-slate-800 border-slate-200',
    accentColor: '#123D36',
    hotelTier: '4-Star Beach Resort',
    flightsIncluded: false,
    mealsIncluded: true,
    transfersIncluded: true,
    visaSupport: false,
    rating: 4.6,
    travelersBooked: 4200,
    style: 'Beach',
    destination: 'Goa',
    destinationIds: ['dest:goa', 'state:goa'],
    features: [
      '4-Star Beach Resort Stay',
      'Daily Buffet Breakfast',
      'Airport Shared Transfers',
      'Old Goa Heritage Tour',
      'Standard Travel Insurance',
    ],
    exclusions: [],
    highlighted: false,
    itinerary: [
      { day: 'Day 1', title: 'Arrival & Beach Evening', desc: 'Check into your beachfront 4-star resort. Unwind at the pool and enjoy a sunset dinner at a beach shack on Baga Beach.' },
      { day: 'Day 2', title: 'Heritage & Spice Tour', desc: 'Visit Old Goa churches, Basilica of Bom Jesus (UNESCO), Fontainhas Latin Quarter, and explore a spice plantation with authentic Goan lunch.' },
      { day: 'Day 3', title: 'Water Sports & Departure', desc: 'Morning water sports at Calangute Beach — parasailing, jet skiing, and banana ride. Checkout and airport transfer.' },
    ],
    testimonials: [
      { author: 'Rahul & Neha', location: 'Pune', text: 'The Silver Getaway was perfect for our weekend in Goa. Amazing beach resort and the Old Goa heritage tour was a highlight!' },
    ],
  },
  {
    id: 2,
    slug: 'gold-experience',
    name: 'Gold Experience',
    image: PACKAGE_IMAGE_MAP['gold-experience'],
    tripType: 'Heritage Circuit',
    durationDays: 7,
    durationText: '7 Days / 6 Nights',
    tag: '🔥 Most Popular',
    tagClass: 'bg-[#123D36] text-[#E7BE7B] border-transparent',
    accentColor: '#123D36',
    hotelTier: '5-Star Heritage Resort',
    flightsIncluded: true,
    mealsIncluded: true,
    transfersIncluded: true,
    visaSupport: false,
    rating: 4.9,
    travelersBooked: 7500,
    style: 'Heritage',
    destination: 'Rajasthan',
    destinationIds: ['state:rajasthan', 'dest:jaipur', 'dest:udaipur'],
    features: [
      '5-Star Heritage Palace Stay',
      'All-Inclusive Authentic Meals',
      'Private AC Car Transfers',
      'Desert Safari with Bonfire',
      'Complimentary Ayurvedic Spa',
      'Dedicated Tour Guide',
    ],
    exclusions: [],
    highlighted: true,
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Jaipur — Pink City Welcome', desc: 'Arrive at Jaipur airport. Private transfer to your heritage palace hotel. Evening explore local markets and enjoy a traditional Rajasthani dinner.' },
      { day: 'Day 2', title: 'Jaipur — Amber Fort & City Palace', desc: 'Elephant ride up to Amber Fort. Visit City Palace, Hawa Mahal, and Jantar Mantar. Evening at Nahargarh Fort for sunset views.' },
      { day: 'Day 3', title: 'Jaipur to Jodhpur — Blue City', desc: 'Drive to Jodhpur. Visit Mehrangarh Fort, Jaswant Thada, and the vibrant blue streets of the old city. Stay at a haveli.' },
      { day: 'Day 4', title: 'Jodhpur to Jaisalmer — Golden City', desc: 'Drive through the Thar Desert. Check into a luxury desert camp. Evening camel ride on the Sam Sand Dunes with bonfire dinner.' },
      { day: 'Day 5', title: 'Jaisalmer Fort & Culture', desc: 'Explore the living Jaisalmer Fort, Patwon Ki Haveli, and Gadisar Lake. Enjoy local Rajasthani folk music and dance.' },
      { day: 'Day 6', title: 'Jaisalmer to Udaipur — City of Lakes', desc: 'Drive to Udaipur. Visit City Palace, Lake Pichola boat ride, and Saheliyon Ki Bari. Evening Dharohar folk dance show.' },
      { day: 'Day 7', title: 'Udaipur & Departure', desc: 'Visit Jagdish Temple and Fateh Sagar Lake. Checkout and transfer to Udaipur airport with premium lounge access.' },
    ],
    testimonials: [
      { author: 'Vikram Kapoor', location: 'Delhi', text: 'Gold Experience was outstanding. The Rajasthan circuit was flawlessly organized — from palace stays to desert camping, every moment was magical!' },
    ],
  },
  {
    id: 3,
    slug: 'platinum-journey',
    name: 'Platinum Journey',
    image: PACKAGE_IMAGE_MAP['platinum-journey'],
    tripType: 'Ultra-Premium India',
    durationDays: 14,
    durationText: '14 Days / 13 Nights',
    tag: '💎 Ultra-Premium',
    tagClass: 'bg-indigo-600 text-white border-transparent',
    accentColor: '#7C3AED',
    hotelTier: 'Private Luxury Suite',
    flightsIncluded: true,
    mealsIncluded: true,
    transfersIncluded: true,
    visaSupport: false,
    rating: 5.0,
    travelersBooked: 1250,
    style: 'Ultra-Luxury',
    destination: 'Multi-State',
    destinationIds: ['state:jammu-kashmir', 'state:kerala', 'state:rajasthan', 'state:goa', 'state:uttar-pradesh'],
    features: [
      'Private Luxury Suite at Every Stop',
      '24/7 Dedicated Chef & Butler',
      'Private Helicopter & Luxury Car',
      'Exclusive Cultural Experiences',
      'Unlimited Ayurvedic Treatments',
      'Personal Concierge Team',
      'Complete Trip Photography',
    ],
    exclusions: [],
    highlighted: false,
    itinerary: [
      { day: 'Day 1-2', title: 'Kashmir — Paradise on Earth', desc: 'Fly to Srinagar. Private shikara ride on Dal Lake. Stay in a premium houseboat. Visit Mughal Gardens, Nishat & Shalimar Bagh.' },
      { day: 'Day 3-5', title: 'Kerala — God\'s Own Country', desc: 'Fly to Kochi. Private houseboat cruise on Alleppey backwaters. Munnar tea garden tour. Periyar wildlife safari. Ayurvedic spa retreat.' },
      { day: 'Day 6-8', title: 'Rajasthan — Royal Heritage', desc: 'Fly to Jaipur. Stay at a royal palace. Amber Fort, City Palace, desert camp in Jaisalmer with camel safari under the stars.' },
      { day: 'Day 9-11', title: 'Goa — Beach Paradise', desc: 'Fly to Goa. 5-star beachfront resort. Private yacht cruise, heritage churches, Dudhsagar Falls excursion, sunset beach dinner.' },
      { day: 'Day 12-13', title: 'Varanasi — Spiritual Heart', desc: 'Fly to Varanasi. Private Ganga Aarti experience, dawn boat ride on the Ganges, Sarnath Buddhist site, and silk weaving village.' },
      { day: 'Day 14', title: 'Delhi — Grand Finale & Departure', desc: 'Fly to Delhi. Private Mughal heritage tour — Red Fort, Humayun\'s Tomb, Qutub Minar. Farewell dinner at a rooftop restaurant.' },
    ],
    testimonials: [
      { author: 'Meera & Raj Khanna', location: 'Bangalore', text: 'The Platinum Journey is the pinnacle of India travel. Five states, world-class luxury, private flights, and a dedicated concierge team — absolutely incredible!' },
    ],
  },
];

// Add-on packages list
export const addons = [
  keralaBackwaterBliss,
  {
    slug: 'himalayan-adventure-trek',
    name: 'Himalayan Adventure Trek',
    tripType: 'Adventure Trek',
    durationDays: 6,
    durationText: '6 Days / 5 Nights',
    img: PACKAGE_IMAGE_MAP['himalayan-adventure-trek'],
    destination: 'Uttarakhand',
    destinationIds: ['state:uttarakhand'],
    style: 'Adventure',
  },
  {
    slug: 'kashmir-valley-tour',
    name: 'Kashmir Valley Tour',
    tripType: 'Romantic Escape',
    durationDays: 5,
    durationText: '5 Days / 4 Nights',
    img: PACKAGE_IMAGE_MAP['kashmir-valley-tour'],
    destination: 'Kashmir',
    destinationIds: ['state:jammu-kashmir'],
    style: 'Romantic',
  },
  {
    slug: 'varanasi-spiritual-journey',
    name: 'Varanasi Spiritual Journey',
    tripType: 'Spiritual Tour',
    durationDays: 3,
    durationText: '3 Days / 2 Nights',
    img: PACKAGE_IMAGE_MAP['varanasi-spiritual-journey'],
    destination: 'Uttar Pradesh',
    destinationIds: ['dest:varanasi', 'state:uttar-pradesh'],
    style: 'Spiritual',
  },
];

// Shown on the home page.
export const featuredPackages = [
  {
    slug: 'royal-rajasthan-circuit',
    name: 'Royal Rajasthan Circuit',
    destination: 'Rajasthan',
    destinationIds: ['state:rajasthan', 'dest:jaipur', 'dest:udaipur'],
    image: PACKAGE_IMAGE_MAP['royal-rajasthan-circuit'],
    durationDays: 7,
    duration: '7 Days / 6 Nights',
    tripType: 'Heritage Tour',
    style: 'Heritage',
    badge: 'Most Popular',
    badgeClass: 'badge-popular',
    features: ['Heritage Palace Stay', 'Desert Safari', 'Private City Tours', 'Traditional Rajasthani Dinner', 'All Transfers Included'],
  },
  keralaBackwaterBliss,
  {
    slug: 'goa-beach-escape',
    name: 'Goa Beach Escape',
    destination: 'Goa',
    destinationIds: ['dest:goa', 'state:goa'],
    image: PACKAGE_IMAGE_MAP['goa-beach-escape'],
    durationDays: 4,
    duration: '4 Days / 3 Nights',
    tripType: 'Beach Escape',
    style: 'Beach',
    badge: 'Fan Favourite',
    badgeClass: 'badge-popular',
    features: ['5-Star Beach Resort', 'Water Sports', 'Old Goa Heritage Tour', 'Spice Plantation Visit', 'Airport Transfers'],
  },
];

// The banner offer on /packages.
export const featuredOffer = {
  slug: 'kerala-backwater-luxury-escape',
  name: 'Kerala Backwater Luxury Escape',
  destination: 'Kerala',
  destinationIds: ['dest:kerala', 'state:kerala'],
  style: 'Nature',
  image: PACKAGE_IMAGE_MAP['kerala-backwater-luxury-escape'],
  description: 'Enquire about our curated houseboat experience and Ayurvedic spa retreat across the Kerala backwaters.',
};

// Deduplicated master list with explicit kind tags for catalog indexing & validation.
export const allPackageRecords = (() => {
  const entries = [
    ...packages.map((p) => ({ raw: p, kind: 'tier' })),
    ...addons.map((p) => ({ raw: p, kind: 'addon' })),
    ...featuredPackages.map((p) => ({ raw: p, kind: 'featured' })),
    { raw: featuredOffer, kind: 'offer' },
  ];
  const seen = new Set();
  const unique = [];
  for (const entry of entries) {
    if (seen.has(entry.raw.slug)) continue;
    seen.add(entry.raw.slug);
    unique.push(entry);
  }
  return unique;
})();
