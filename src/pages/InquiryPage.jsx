// Dedicated Unified Inquiry Page (/inquiry, /inquiry/package/:slug, /inquiry/destination/:slug — Phase 17).
// Handles direct URL access, refresh, invalid slug protection, and Phase 14 custom draft handoff.

import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Compass } from 'lucide-react';
import { travelCatalog } from '../data/travelCatalog.js';
import { allPackageRecords } from '../data/packages.js';
import featuredDestinations from '../data/featuredDestinations.js';
import { resolveInquiry } from '../data/inquiryContext.js';
import { INQUIRY_TYPES } from '../domain/inquiryContract.js';
import { resolvePackageDetail } from '../domain/packageDetail.js';
import { resolveDestinationDetail } from '../domain/destinationDetail.js';
import { DESTINATION_COORDS } from '../domain/destinationMapData.js';
import { STORAGE_KEYS, readStorage } from '../services/storageService.js';
import { sanitizeDraft } from '../domain/itineraryBuilder.js';
import { ROUTES } from '../config/routes.js';
import { Container } from '../components/ui/Layout.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import UnifiedInquiryFlow from '../components/inquiry/UnifiedInquiryFlow.jsx';

export default function InquiryPage({ mode = 'general' }) {
  const { slug } = useParams();
  const location = useLocation();

  const resolved = useMemo(() => {
    if (mode === 'package') {
      const model = resolvePackageDetail(slug, {
        rawPackages: allPackageRecords,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        featuredDestinations,
        coordsMap: DESTINATION_COORDS,
      });
      if (!model) return { notFound: true, label: 'Package Not Found' };
      const params = new URLSearchParams(location.search);
      const rawDate = params.get('date') || '';
      const rawTrav = Number(params.get('travelers'));
      return {
        notFound: false,
        lockType: true,
        context: {
          type: INQUIRY_TYPES.PACKAGE,
          packageId: model.slug,
          packageName: model.name,
          destination: model.destination,
          duration: model.durationLabel,
          image: model.image,
          inclusions: model.inclusions,
          preferredDate: /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '',
          travelers: Number.isInteger(rawTrav) && rawTrav >= 1 && rawTrav <= 50 ? String(rawTrav) : '',
          groupType: ['Solo', 'Couple', 'Family', 'Friends / Group'].includes(params.get('group') || '') ? params.get('group') : '',
          stayPreference: (params.get('stay') || '').trim().slice(0, 60),
        },
      };
    }

    if (mode === 'destination') {
      const model = resolveDestinationDetail(slug, {
        featuredDestinations,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        packages: travelCatalog.packages,
        coordsMap: DESTINATION_COORDS,
      });
      if (!model) return { notFound: true, label: 'Destination Not Found' };
      return {
        notFound: false,
        lockType: true,
        context: {
          type: INQUIRY_TYPES.DESTINATION,
          destinationId: model.slug,
          destination: model.name,
          stateId: model.stateId || undefined,
          cityId: model.cityId || undefined,
          duration: model.durationDays ? `${model.durationDays + 1} Days / ${model.durationDays} Nights` : '',
          image: model.image,
        },
      };
    }

    const baseCtx = resolveInquiry(location.search);
    return {
      notFound: false,
      lockType: false,
      context: baseCtx,
    };
  }, [mode, slug, location.search]);

  // Read non-PII Phase 14 itinerary draft only when opening custom inquiry
  const customDraft = useMemo(() => {
    if (resolved.notFound || resolved.context.type !== INQUIRY_TYPES.CUSTOM) return null;
    const saved = readStorage(STORAGE_KEYS.ITINERARY_DRAFT, null);
    if (!saved) return null;
    return sanitizeDraft(saved, {
      attractionsById: travelCatalog.attractionsById,
      citiesById: travelCatalog.citiesById,
      statesById: travelCatalog.statesById,
    });
  }, [resolved]);

  useEffect(() => {
    const prev = document.title;
    if (resolved.notFound) {
      document.title = `${resolved.label} | Safar Hamara`;
    } else if (resolved.context.packageName) {
      document.title = `Request a Quote: ${resolved.context.packageName} | Safar Hamara`;
    } else if (resolved.context.destination) {
      document.title = `Plan ${resolved.context.destination} Inquiry | Safar Hamara`;
    } else {
      document.title = 'Trip Inquiry | Safar Hamara';
    }
    return () => { document.title = prev; };
  }, [resolved]);

  if (resolved.notFound) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] pt-[calc(var(--nav-h)+3rem)] pb-24">
        <Container className="max-w-2xl text-center">
          <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-8 sm:p-10 space-y-4">
            <p className="type-eyebrow text-[#983E25]">{resolved.label}</p>
            <h1 className="text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              We couldn&apos;t load that inquiry link
            </h1>
            <p className="text-sm text-[#455A52]">
              The selected package or destination was not found in our catalog. Start a general inquiry or browse available options below.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <ButtonLink to={ROUTES.INQUIRY} variant="primary" size="md">
                Start General Inquiry
              </ButtonLink>
              <ButtonLink to={ROUTES.PACKAGES} variant="outline" size="md">
                Browse Packages
              </ButtonLink>
              <ButtonLink to={ROUTES.PLAN_TRIP} variant="ghost" size="md" leftIcon={<Compass className="w-4 h-4" />}>
                Itinerary Builder
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      <section className="bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-10 border-b border-[#E7BE7B]/25">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/90">
              <li><Link to={ROUTES.HOME} className="hover:text-[#E7BE7B]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" /></li>
              <li><span aria-current="page" className="font-semibold text-[#E7BE7B]">Trip Inquiry</span></li>
            </ol>
          </nav>
          <p className="type-eyebrow text-[#E7BE7B] mb-2">Personalized Quotation Request</p>
          <h1
            className="font-bold text-[#F8F5EF] tracking-tight"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.1 }}
          >
            {resolved.context.packageName
              ? `Request a quote: ${resolved.context.packageName}`
              : resolved.context.destination
                ? `Plan your ${resolved.context.destination} inquiry`
                : 'Request a personalized quote'}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#D6E4DB] max-w-2xl leading-relaxed">
            Share your preferred dates, travelers, and travel style. Every inquiry is reviewed personally by our team — no automated payment or booking takes place online.
          </p>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <UnifiedInquiryFlow
          key={`${mode}-${slug || ''}-${location.search}`}
          initialContext={resolved.context}
          sourcePage={location.pathname}
          lockType={resolved.lockType}
          customDraft={customDraft}
        />
      </Container>
    </div>
  );
}
