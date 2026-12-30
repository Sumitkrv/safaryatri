/**
 * Home.jsx — Phase 07 Complete Homepage Transformation
 * Editorial Indian travel agency experience built on Phase 04 tokens & UI primitives.
 * Eliminates unverified partner logos (SH-TRUST-03), stock testimonials (SH-TRUST-01),
 * dead video modal (SH-HOME-05), duplicate newsletter banner, and legacy styling.
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  Sun,
  MessageSquareQuote,
  Phone,
  MessageCircle,
} from 'lucide-react';
import Hero from '../components/Hero.jsx';
import CoverageStrip from '../components/home/CoverageStrip.jsx';
import GalleryLightbox from '../components/home/GalleryLightbox.jsx';
import HomeCtaBand from '../components/home/HomeCtaBand.jsx';
import SafeImage from '../components/SafeImage.jsx';
import { Section, SectionHeader } from '../components/ui/Layout.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Badge, EditorialImageFrame, PackageCardShell } from '../components/ui/Card.jsx';
import { Accordion } from '../components/ui/Overlays.jsx';
import { getHomeFeaturedCards, getCatalogStats } from '../data/travelCatalog.js';
import {
  INDIA_REGIONS,
  ISLAND_HIGHLIGHT,
  HOME_PACKAGES,
  TRAVEL_EXPERIENCES,
  PLANNING_STEPS,
  WHY_US_PILLARS,
  HOME_FAQS,
} from '../data/homeContent.js';
import { ROUTES, buildExploreStateUrl, buildContactUrl, buildPackageDetailUrl } from '../config/routes.js';
import { telHref, whatsappHref } from '../config/business.js';
import { EASE_EDITORIAL } from '../design-system/motion.js';

const stats = getCatalogStats();
const allFeatured = getHomeFeaturedCards();

// Reorder featured destinations for an asymmetric editorial showcase:
// Lead row: Kerala (7 cols) + Rajasthan (5 cols)
// Supporting row: Goa, Kashmir, Uttarakhand, Himachal Pradesh (4 cols)
const orderedSlugs = ['kerala', 'rajasthan', 'goa', 'jammu-kashmir', 'uttarakhand', 'himachal-pradesh'];
const homeDestinations = orderedSlugs
  .map((slug) => allFeatured.find((d) => d.slug === slug))
  .filter(Boolean);

const leadDestinations = homeDestinations.slice(0, 2);
const gridDestinations = homeDestinations.slice(2);

function DestinationFeatureCard({ dest, lead = false, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.42, delay: index * 0.04, ease: EASE_EDITORIAL }}
      className={lead ? (index === 0 ? 'lg:col-span-7' : 'lg:col-span-5') : 'min-w-0'}
    >
      <Link
        to={buildExploreStateUrl(dest.stateQuery)}
        className="group flex flex-col h-full rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#E4DFD5] shadow-[0_8px_24px_-8px_rgba(18,61,54,0.1)] hover:border-[#BFC5BD] hover:shadow-[0_18px_40px_-12px_rgba(11,39,34,0.18)] hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
      >
        <div
          className={`relative overflow-hidden bg-[#123D36] ${
            lead ? 'aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[340px]' : 'aspect-[4/3]'
          }`}
        >
          <SafeImage
            src={dest.image}
            alt={`${dest.name}, ${dest.region}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            fallbackClassName="pb-16 pt-10"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -bottom-px bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/25 to-transparent"
          />

          <div className="absolute top-3.5 left-3.5">
            <Badge variant="gold">{dest.tag}</Badge>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-[#F8F5EF]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B] mb-1">
              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
              {dest.region}
            </p>
            <h3
              className={`font-semibold leading-tight text-[#F8F5EF] ${
                lead ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.35rem]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {dest.name}
            </h3>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
          <div className="space-y-3">
            {dest.desc && (
              <p className={`text-sm text-[#455A52] leading-relaxed ${lead ? 'line-clamp-2' : 'line-clamp-2'}`}>
                {dest.desc}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#566A62]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
                {dest.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
                Best: {dest.bestSeason}
              </span>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#E4DFD5] flex items-center justify-between gap-2 text-sm font-semibold text-[#123D36] group-hover:text-[#983E25] transition-colors">
            <span>Explore {dest.name}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 shrink-0"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  return (
    <div className="bg-[#F8F5EF] text-[#172822]">
      {/* ── 01. CINEMATIC HERO & DESTINATION SEARCH ── */}
      <Hero />

      {/* ── 02. FACTUAL COVERAGE STRIP ── */}
      <CoverageStrip />

      {/* ── 03. POPULAR DESTINATIONS ── */}
      <Section id="destinations" tone="ivory" spacing="lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <SectionHeader
            align="left"
            eyebrow="Curated Escapes"
            title="Find your next"
            accent="extraordinary escape."
            subtitle="Explore six standout regions across India — each linked directly to its city-by-city travel guide with zero guesswork."
            className="mb-0"
          />
          <ButtonLink
            to={ROUTES.DESTINATIONS}
            variant="outline"
            size="md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="self-start md:self-auto shrink-0"
          >
            All Destinations
          </ButtonLink>
        </div>

        {/* Asymmetric editorial lead pair (7 + 5 columns on lg) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {leadDestinations.map((dest, idx) => (
            <DestinationFeatureCard key={dest.id} dest={dest} lead index={idx} />
          ))}
        </div>

        {/* Supporting 4-column editorial row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {gridDestinations.map((dest, idx) => (
            <DestinationFeatureCard key={dest.id} dest={dest} index={idx + 2} />
          ))}
        </div>
      </Section>

      {/* ── 04. EXPLORE INDIA BY REGION ── */}
      <Section id="regions" tone="sage" spacing="lg">
        <SectionHeader
          eyebrow="Across the Subcontinent"
          title="Explore India"
          accent="by region."
          subtitle={`Browse all ${stats.totalStates} states and ${stats.totalUnionTerritories} union territories organized geographically — from alpine passes in the north to backwaters in the south.`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDIA_REGIONS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 1, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_EDITORIAL }}
              className="group flex flex-col rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#C3D4C9] shadow-[0_6px_20px_-8px_rgba(18,61,54,0.08)] hover:border-[#123D36]/35 hover:shadow-[0_16px_34px_-12px_rgba(11,39,34,0.16)] transition-all duration-300"
            >
              <Link
                to={item.to}
                className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#123D36]"
              >
                <EditorialImageFrame
                  src={item.image}
                  alt={item.region}
                  ratio="destination"
                  scrim
                >
                  <div className="absolute top-3.5 left-3.5">
                    <Badge variant="sage">
                      {item.stateCount} {item.stateCount === 1 ? 'Entry' : 'Entries'} · {item.cityCount} Cities
                    </Badge>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-[#F8F5EF]">
                    <h3
                      className="text-xl sm:text-2xl font-semibold leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.region}
                    </h3>
                  </div>
                </EditorialImageFrame>
              </Link>

              <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
                <p className="text-sm text-[#455A52] leading-relaxed">{item.tagline}</p>

                {/* Sibling state chip links (never nested inside parent <a>) */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.stateLinks.map((st) => (
                      <Link
                        key={st.label}
                        to={st.to}
                        className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E6EFE9] text-[#123D36] hover:bg-[#123D36] hover:text-[#F8F5EF] transition-colors"
                      >
                        {st.label}
                      </Link>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#E4DFD5] flex items-center justify-between">
                    <span className="text-xs text-[#566A62]">{item.placeCount}+ places listed</span>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#983E25] hover:text-[#84331D] transition-colors"
                    >
                      Explore region <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Islands & UT Highlight Strip */}
        {ISLAND_HIGHLIGHT && (
          <div className="mt-6 rounded-2xl bg-[#FFFDFA] border border-[#C3D4C9] p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-20 h-16 sm:w-24 sm:h-[70px] rounded-xl overflow-hidden shrink-0 bg-[#123D36]">
                <SafeImage
                  src={ISLAND_HIGHLIGHT.image}
                  alt={ISLAND_HIGHLIGHT.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="type-eyebrow text-[#983E25]">{ISLAND_HIGHLIGHT.region}</p>
                <h3
                  className="text-lg sm:text-xl font-bold text-[#172822] leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {ISLAND_HIGHLIGHT.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#455A52] mt-0.5">{ISLAND_HIGHLIGHT.tagline}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <ButtonLink to={ISLAND_HIGHLIGHT.to} variant="outline" size="sm">
                View Islands
              </ButtonLink>
              <ButtonLink
                to={ROUTES.EXPLORE_INDIA}
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Full {stats.totalEntries}-Region Guide
              </ButtonLink>
            </div>
          </div>
        )}
      </Section>

      {/* ── 05. CURATED TRAVEL PACKAGES ── */}
      <Section id="packages" tone="ivory" spacing="lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <SectionHeader
            align="left"
            eyebrow="Curated Itineraries"
            title="Thoughtfully designed"
            accent="packages."
            subtitle="Starting-point circuits you can customize around your dates, pace, and stay preferences. Prices are quoted personally on inquiry."
            className="mb-0"
          />
          <ButtonLink
            to={ROUTES.PACKAGES}
            variant="outline"
            size="md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="self-start md:self-auto shrink-0"
          >
            Compare All Packages
          </ButtonLink>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-7">
          {HOME_PACKAGES.map((pkg, idx) => (
            <motion.div
              key={pkg.slug}
              initial={{ opacity: 1, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.05, ease: EASE_EDITORIAL }}
              className="h-full"
            >
              <PackageCardShell
                image={pkg.image}
                alt={`${pkg.name} — ${pkg.destination}`}
                eyebrow={`${pkg.destination} · ${pkg.style}`}
                title={pkg.name}
                duration={pkg.duration}
                featured={pkg.isFeatured}
                badge={
                  pkg.badge ? (
                    <Badge variant={pkg.isFeatured ? 'gold' : 'terracotta'}>{pkg.badge}</Badge>
                  ) : null
                }
                highlights={
                  <ul className="space-y-2">
                    {pkg.features.slice(0, 5).map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            pkg.isFeatured ? 'text-[#E7BE7B]' : 'text-[#123D36]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                }
                footer={
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <Link
                      to={buildPackageDetailUrl(pkg.slug)}
                      className={`text-xs font-bold underline underline-offset-4 ${
                        pkg.isFeatured ? 'text-[#E7BE7B] hover:text-[#F8F5EF]' : 'text-[#123D36] hover:text-[#983E25]'
                      }`}
                    >
                      View Details
                    </Link>
                    <ButtonLink
                      to={pkg.inquiryHref}
                      variant={pkg.isFeatured ? 'gold' : 'primary'}
                      size="sm"
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Request a Quote
                    </ButtonLink>
                  </div>
                }
              />
            </motion.div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-[#455A52]">
          Want a multi-state or completely bespoke itinerary?{' '}
          <Link
            to={buildContactUrl({ type: 'custom' })}
            className="font-semibold text-[#983E25] underline underline-offset-4 hover:text-[#84331D]"
          >
            Plan a custom trip
          </Link>
        </p>
      </Section>

      {/* ── 06. DISCOVER TRAVEL EXPERIENCES (varied bento grid) ── */}
      <Section id="experiences" tone="surface" spacing="lg">
        <SectionHeader
          eyebrow="Travel Your Way"
          title="Experiences shaped"
          accent="by India."
          subtitle="Choose a style of journey to explore matching destinations or launch a themed custom trip inquiry."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {TRAVEL_EXPERIENCES.map((exp, idx) => {
            const Icon = exp.icon;
            const spanClass =
              exp.span === 'lead'
                ? 'sm:col-span-2 aspect-[16/10] lg:aspect-auto lg:h-[290px]'
                : exp.span === 'wide'
                  ? 'sm:col-span-2 aspect-[16/10] lg:aspect-auto lg:h-[260px]'
                  : 'aspect-[4/3] lg:aspect-auto lg:h-[260px]';

            // Keep row heights consistent when lead + 2 standard sit on row 1 (col 2+1+1=4)
            const adjustedHeight =
              idx <= 2 ? 'aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-[290px]' : spanClass;

            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_EDITORIAL }}
                className={exp.span === 'lead' || exp.span === 'wide' ? 'sm:col-span-2' : ''}
              >
                <Link
                  to={exp.to}
                  className={`group relative block overflow-hidden rounded-2xl bg-[#123D36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${adjustedHeight}`}
                >
                  <SafeImage
                    src={exp.image}
                    alt={exp.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/95 via-[#0B2722]/52 to-[#0B2722]/15 group-hover:from-[#0B2722] transition-colors"
                  />

                  <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[#0B2722]/55 border border-[#E7BE7B]/45 text-[#E7BE7B] flex items-center justify-center backdrop-blur-[2px]">
                    <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </div>

                  <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#0B2722]/60 border border-[#E7BE7B]/40 text-[#F8F5EF] flex items-center justify-center backdrop-blur-[2px] group-hover:bg-[#B64E32] group-hover:border-[#B64E32] transition-all">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-5 text-[#F8F5EF]">
                    <h3
                      className="text-xl sm:text-2xl font-semibold leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {exp.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#F8F5EF]/90 max-w-md">{exp.subtitle}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* ── 07. PERSONALIZED TRIP PLANNING & HOW IT WORKS (consolidated) ── */}
      <Section id="plan-your-trip" tone="forest" spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left editorial pitch */}
          <div className="lg:col-span-5">
            <p className="type-eyebrow text-[#E7BE7B] mb-3 inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
              Bespoke Planning
            </p>
            <h2
              className="font-bold text-[#F8F5EF] tracking-tight"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h2)', lineHeight: 1.14 }}
            >
              Your journey, designed your way.
            </h2>
            <p className="mt-4 text-base text-[#D6E4DB] leading-relaxed">
              Use our interactive India guide to hand-pick the cities and attractions that matter to you, export a clean PDF summary, and send your shortlist straight to our team for personal planning.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                to={ROUTES.EXPLORE_INDIA}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="focus-visible:outline-[#E7BE7B]"
              >
                Build My Itinerary
              </ButtonLink>
              <ButtonLink
                to={buildContactUrl({ type: 'custom' })}
                variant="outline-inverse"
                size="lg"
              >
                Share Requirements
              </ButtonLink>
            </div>
          </div>

          {/* Right connected 4-step editorial timeline */}
          <ol className="lg:col-span-7 divide-y divide-[#25574E] border-t border-b border-[#25574E]">
            {PLANNING_STEPS.map((item, idx) => (
              <motion.li
                key={item.step}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_EDITORIAL }}
                className="py-5 sm:py-6 flex items-start gap-5"
              >
                <span
                  className="text-2xl sm:text-3xl font-bold text-[#E7BE7B] leading-none shrink-0 w-10 pt-0.5 tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.step}
                </span>
                <div className="min-w-0">
                  <h3
                    className="text-lg sm:text-xl font-semibold text-[#F8F5EF]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#D6E4DB] leading-relaxed">{item.desc}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ── 08. WHY CHOOSE SAFAR HAMARA (4 honest pillars) ── */}
      <Section id="why-us" tone="ivory" spacing="lg">
        <SectionHeader
          eyebrow="Why Safar Hamara"
          title="Planned with clarity,"
          accent="built around you."
          subtitle="Simple, transparent travel planning focused on what genuinely makes a trip across India easier."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x divide-[#D9D5CC]">
          {WHY_US_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_EDITORIAL }}
                className="flex flex-col lg:px-7 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] text-[#123D36] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3
                  className="text-lg font-bold text-[#172822]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-[#455A52] leading-relaxed">{pillar.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* ── 09. CURATED TRAVEL GALLERY ── */}
      <Section id="gallery" tone="sage" spacing="lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <SectionHeader
            align="left"
            eyebrow="Travel Gallery"
            title="Scenes from"
            accent="across India."
            subtitle="Click any photograph to view it full-size with keyboard controls, or jump directly into that region's guide."
            className="mb-0"
          />
          <p className="text-xs font-medium text-[#455A52] md:text-right max-w-xs">
            Licensed photography from Wikimedia Commons.{' '}
            <Link to={ROUTES.PHOTO_CREDITS} className="underline underline-offset-2">See photo credits</Link>.
          </p>
        </div>

        <GalleryLightbox />
      </Section>

      {/* ── 10. VERIFIED FEEDBACK POLICY & FAQ ── */}
      <Section id="faq" tone="ivory" spacing="lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Honest Feedback Note (replaces unverified stock testimonials & broken videos) */}
          <div className="lg:col-span-5 space-y-5">
            <p className="type-eyebrow text-[#983E25] inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#B64E32]" />
              Answers &amp; Transparency
            </p>
            <h2
              className="font-bold text-[#172822] tracking-tight"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h2)', lineHeight: 1.15 }}
            >
              Frequently asked questions.
            </h2>
            <p className="text-sm sm:text-base text-[#455A52] leading-relaxed">
              Clear answers about how trip planning, quotations, and customization work before you send an inquiry.
            </p>

            {/* Honest Guest Stories Notice */}
            <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#123D36] text-[#E7BE7B] flex items-center justify-center shrink-0">
                  <MessageSquareQuote className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3
                    className="text-base font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Verified Traveler Stories
                  </h3>
                  <p className="mt-1.5 text-sm text-[#455A52] leading-relaxed">
                    We only publish genuine traveler reviews shared with permission. Verified feedback and consented stories will appear here as they are approved — no stock portraits or fabricated ratings.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 text-[#123D36] hover:text-[#983E25] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      Speak to the team
                    </a>
                    <a
                      href={whatsappHref('Hi Safar Hamara, I would like to learn more about planning a trip.')}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 text-[#1E5C45] hover:text-[#123D36] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Accessible Accordion */}
          <div className="lg:col-span-7">
            <Accordion items={HOME_FAQS} defaultOpenIndex={0} />
          </div>
        </div>
      </Section>

      {/* ── 11. FINAL CONVERSION SECTION ── */}
      <HomeCtaBand />
    </div>
  );
}
