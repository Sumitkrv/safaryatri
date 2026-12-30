// AboutPage.jsx — Phase 20 Complete Editorial About Us Experience.
// Strictly truthful brand storytelling: zero invented founding year, founders, awards,
// office locations, team sizes, customer counts, certifications, or fabricated testimonials.
// Uses existing authorized local Safar Hamara editorial imagery (BANNER_IMAGE_MAP & GALLERY_IMAGE_MAP).

import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BUSINESS, telHref, whatsappHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import { BANNER_IMAGE_MAP, EXPERIENCE_IMAGE_MAP } from '../data/imageManifest.js';
import { getCatalogStats } from '../data/travelCatalog.js';
import SafeImage from '../components/SafeImage.jsx';
import { Breadcrumbs } from '../components/ui/Overlays.jsx';
import { Container, EditorialRule, Section, SectionHeader } from '../components/ui/Layout.jsx';
import HowItWorksTimeline from '../components/institutional/HowItWorksTimeline.jsx';

const DIFFERENCE_POINTS = Object.freeze([
  {
    index: '01',
    title: 'Itineraries built around your pace, not fixed templates',
    desc: 'Every curated package is a starting point. Add hill towns, trim long drives, swap hotel categories, or pick individual attractions from our India guide.',
  },
  {
    index: '02',
    title: 'Transparent quotations before any commitment',
    desc: 'We separate browsing from booking. Every inquiry receives a direct human review and written breakdown of inclusions, exclusions, taxes, and vendor terms before you confirm.',
  },
  {
    index: '03',
    title: 'Honest communication without automated bots',
    desc: 'No misleading countdown timers, fabricated review counts, or auto-generated checkout charges. You talk directly with our team by phone, email, or WhatsApp.',
  },
  {
    index: '04',
    title: 'Practical multi-state discovery in one place',
    desc: 'From Rajasthan heritage circuits to Kerala backwaters, Himalayan valleys, and coastal escapes, explore structured destination insights and save a draft PDF anytime.',
  },
]);

export default function AboutPage() {
  const stats = useMemo(() => getCatalogStats(), []);

  useEffect(() => {
    const prev = document.title;
    document.title = 'About Us | Safar Hamara Travel Agency';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {/* ── 1. Cinematic Editorial Hero ── */}
      <section className="relative min-h-[64vh] sm:min-h-[72vh] supports-[min-height:100svh]:min-h-[64svh] sm:supports-[min-height:100svh]:min-h-[72svh] flex items-end overflow-hidden bg-[#0B2722] border-b border-[#E7BE7B]/25">
        <SafeImage
          src={BANNER_IMAGE_MAP['collection-himalaya']}
          alt="Deodar forest trail winding toward sunlit Himalayan peaks in golden light"
          loading="eager"
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(11,39,34,0.94) 0%, rgba(18,61,54,0.55) 48%, rgba(11,39,34,0.68) 100%)',
          }}
        />
        <Container className="relative z-10 pt-[calc(var(--nav-h)+2.5rem)] pb-14 sm:pb-20 space-y-6">
          <Breadcrumbs
            items={[
              { label: 'Home', href: ROUTES.HOME },
              { label: 'About Us' },
            ]}
            className="[&_ol]:text-[#D6E4DB] [&_a]:text-[#E7BE7B] [&_span[aria-current]]:text-[#F8F5EF]"
          />
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl space-y-5"
          >
            <p className="type-eyebrow text-[#E7BE7B]">About Safar Hamara</p>
            <h1
              className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.08] tracking-tight text-[#F8F5EF]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Beyond Destinations.{' '}
              <span className="text-[#E7BE7B] italic block sm:inline">
                Journeys That Stay With You.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#D6E4DB] max-w-xl leading-relaxed">
              Thoughtful, personalized India travel planning grounded in clear communication, flexible routes, and genuine human assistance.
            </p>
            <div className="pt-1">
              <Link
                to={ROUTES.PLAN_TRIP}
                className="min-h-[48px] px-7 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors shadow-[0_12px_28px_-8px_rgba(11,39,34,0.45)]"
              >
                Start Planning Your Trip <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>

      {/* ── 2. Our Story (Asymmetric Editorial Composition) ── */}
      <Section tone="ivory" spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0.92, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-5"
          >
            <p className="type-eyebrow text-[#983E25] inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#B64E32]" />
              Our Story &amp; Purpose
            </p>
            <h2
              className="text-3xl sm:text-4xl font-bold leading-tight text-[#172822]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Travel planning should feel calm, clear, and deeply personal.
            </h2>
            <p className="text-base text-[#455A52] leading-relaxed">
              Planning a journey across India often means piecing together sprawling geographies, shifting seasons, unfamiliar transfer times, and crowded booking sites. Safar Hamara was shaped to offer a simpler path: discover regions honestly, hand-pick the places that matter to you, and collaborate directly with a real travel team before committing a single rupee.
            </p>
            <p className="text-base text-[#455A52] leading-relaxed">
              Whether you are coordinating a family pilgrimage, a quiet backwater retreat, a royal Rajasthan circuit, or your first multi-state holiday, our focus stays the same — listen first, outline realistic options, and keep every term written and easy to review.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-sm font-semibold">
              <Link
                to={ROUTES.EXPLORE_INDIA}
                className="text-[#123D36] hover:text-[#983E25] inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                Explore India Guide <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.PACKAGES}
                className="text-[#123D36] hover:text-[#983E25] inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                Browse Tour Packages <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0.92, scale: 0.99 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-2.5"
          >
            <div className="rounded-2xl overflow-hidden border border-[#E4DFD5] shadow-[0_24px_48px_-16px_rgba(11,39,34,0.18)] aspect-[4/3]">
              <SafeImage
                src={BANNER_IMAGE_MAP['collection-royal']}
                alt="Rajasthan scalloped sandstone heritage courtyard in warm afternoon sunlight"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-[11px] text-[#566A62]">
              Illustrative editorial artwork inspired by Indian heritage architecture (credited on{' '}
              <Link to={ROUTES.PHOTO_CREDITS} className="underline">Photo Credits</Link>).
            </figcaption>
          </motion.figure>
        </div>
      </Section>

      {/* ── 3. Travel Philosophy, Mission & Vision (Forest Green Statement Band) ── */}
      <Section tone="forest" spacing="lg" className="border-y border-[#E7BE7B]/25">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <p className="type-eyebrow text-[#E7BE7B]">Travel Philosophy</p>
          <blockquote
            className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#F8F5EF] leading-[1.3]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            “Every traveler deserves clear choices, realistic pacing, and straight answers — never hurried itineraries or hidden conditions.”
          </blockquote>
        </div>

        <EditorialRule tone="gold" className="my-12 max-w-4xl mx-auto" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
          <div className="space-y-3 border-l-2 border-[#E7BE7B] pl-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E7BE7B]">Our Mission</p>
            <h3
              className="text-2xl font-bold text-[#F8F5EF]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Make custom India travel approachable and transparent.
            </h3>
            <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed">
              Combine structured destination research with attentive human planning so families, couples, solo travelers, and groups can design journeys with complete clarity.
            </p>
          </div>
          <div className="space-y-3 border-l-2 border-[#E7BE7B]/60 pl-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E7BE7B]">Our Vision</p>
            <h3
              className="text-2xl font-bold text-[#F8F5EF]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Earn trust through honesty on every single inquiry.
            </h3>
            <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed">
              Build lasting traveler confidence by favoring verified information, fair written quotations, and thoughtful routes across India&apos;s diverse states and Union Territories.
            </p>
          </div>
        </div>
      </Section>

      {/* ── 4. What Makes Our Trips Different (Editorial Index + Image) ── */}
      <Section tone="surface" spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <SectionHeader
              eyebrow="Why Safar Hamara"
              title="What makes our approach"
              accent="different."
              align="left"
              className="mb-4 md:mb-6"
            />
            <div className="rounded-2xl overflow-hidden border border-[#E4DFD5] aspect-[4/3]">
              <SafeImage
                src={BANNER_IMAGE_MAP['collection-spiritual']}
                alt="Soft dawn light over serene river ghats with floating terracotta lamps"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-[#566A62]">
              Illustrative editorial scene inspired by India&apos;s sacred rivers.
            </p>
          </div>

          <ol className="lg:col-span-7 divide-y divide-[#E4DFD5] border-t border-b border-[#E4DFD5]">
            {DIFFERENCE_POINTS.map((item) => (
              <li key={item.index} className="py-7 flex gap-5 sm:gap-7 items-start">
                <span
                  className="text-2xl sm:text-3xl font-bold text-[#B64E32] shrink-0 w-10"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.index}
                </span>
                <div className="space-y-2">
                  <h3
                    className="text-xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#455A52] leading-relaxed">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ── 5. Destination Expertise (Strictly Computed Catalog Figures) ── */}
      <Section tone="sage" spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <SectionHeader
              eyebrow="Destination Coverage"
              title="Structured India knowledge at your"
              accent="fingertips."
              subtitle="Every number below is computed directly from our active travel guide catalog — never rounded up or fabricated."
              align="left"
              className="mb-4 md:mb-6"
            />
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              <div className="border-t-2 border-[#123D36] pt-4">
                <span
                  className="block text-3xl sm:text-4xl font-bold text-[#123D36]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stats.totalStates} + {stats.totalUnionTerritories}
                </span>
                <span className="block text-xs sm:text-sm font-semibold text-[#455A52] mt-1">
                  States &amp; UTs
                </span>
              </div>
              <div className="border-t-2 border-[#123D36] pt-4">
                <span
                  className="block text-3xl sm:text-4xl font-bold text-[#123D36]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stats.totalCities}
                </span>
                <span className="block text-xs sm:text-sm font-semibold text-[#455A52] mt-1">
                  Curated Locations
                </span>
              </div>
              <div className="border-t-2 border-[#123D36] pt-4">
                <span
                  className="block text-3xl sm:text-4xl font-bold text-[#123D36]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stats.totalPlaces}
                </span>
                <span className="block text-xs sm:text-sm font-semibold text-[#455A52] mt-1">
                  Listed Attractions
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={ROUTES.EXPLORE_INDIA}
                className="min-h-[44px] px-6 rounded-full bg-[#123D36] hover:bg-[#0B2722] text-[#F8F5EF] text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <Compass className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                Open Explore India
              </Link>
              <Link
                to={ROUTES.DESTINATIONS}
                className="min-h-[44px] px-6 rounded-full border border-[#123D36] text-[#123D36] hover:bg-[#123D36] hover:text-[#F8F5EF] text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                Featured Destinations
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#C3D4C9] aspect-[4/3] shadow-[0_18px_40px_-14px_rgba(11,39,34,0.16)]">
              <SafeImage
                src={EXPERIENCE_IMAGE_MAP['backwaters-nature']}
                alt="NohKalikai Falls plunging into a deep emerald gorge in Meghalaya, Northeast India"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* ── 6. How We Plan Journeys ── */}
      <Section tone="ivory" spacing="lg">
        <SectionHeader
          eyebrow="Our Process"
          title="How we plan your"
          accent="journey."
          subtitle="Five clear steps from your first message to departure — keeping every quotation, revision, and confirmation in writing."
          align="center"
        />
        <HowItWorksTimeline />
      </Section>

      {/* ── 7. Transparency, Team & Customer Reviews Statement (No Fabricated Claims) ── */}
      <Section tone="surface" spacing="md" className="border-t border-[#E4DFD5]">
        <div className="max-w-4xl mx-auto rounded-2xl bg-[#F8F5EF] border border-[#E4DFD5] p-6 sm:p-10 space-y-5">
          <div className="flex items-start gap-4">
            <span className="w-11 h-11 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <p className="type-eyebrow text-[#983E25]">Transparency Standard</p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#172822]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Verified details only — never fabricated credentials.
              </h2>
              <p className="text-sm sm:text-base text-[#455A52] leading-relaxed">
                We intentionally omit unverified star ratings, fake review quotes, stock portraits posing as staff, founding dates, or unauthorized partner logos. Verified team profiles, registered business credentials, physical office address, and approved customer stories will be published here once confirmed directly by the business owner.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pl-0 sm:pl-15 pt-1 text-xs font-bold">
            <Link to={ROUTES.BOOKING_POLICY} className="text-[#123D36] hover:text-[#983E25] underline underline-offset-4">
              Booking Policy (Draft)
            </Link>
            <Link to={ROUTES.PRIVACY} className="text-[#123D36] hover:text-[#983E25] underline underline-offset-4">
              Privacy Policy (Draft)
            </Link>
            <Link to={ROUTES.FAQS} className="text-[#123D36] hover:text-[#983E25] underline underline-offset-4">
              Read FAQs
            </Link>
          </div>
        </div>
      </Section>

      {/* ── 8. Consultation CTA ── */}
      <Section tone="sage-strong" spacing="md">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <p className="type-eyebrow text-[#983E25]">Plan With Real People</p>
          <h2
            className="text-3xl sm:text-4xl font-bold text-[#172822] leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Ready to talk through your India itinerary?
          </h2>
          <p className="text-sm sm:text-base text-[#455A52]">
            {BUSINESS.responseExpectation}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={ROUTES.CONTACT}
              className="min-h-[48px] px-7 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              Contact Our Team <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={telHref}
              className="min-h-[48px] px-6 rounded-full bg-[#FFFDFA] border border-[#123D36] text-[#123D36] hover:bg-[#E6EFE9] text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" /> {BUSINESS.phoneDisplay}
            </a>
            <a
              href={whatsappHref('Hello Safar Hamara, I would like to discuss planning a trip in India.')}
              target="_blank"
              rel="noreferrer noopener"
              className="min-h-[48px] px-6 rounded-full bg-[#1E5C45] hover:bg-[#174936] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </div>
      </Section>
    </div>
  );
}
