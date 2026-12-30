// Dedicated State / Union Territory Detail View inside Explore India (Phase 12).
// Shows regional hero, accurate administrative classification, optional note, counts,
// top experience tags, direct inquiry + destination guide links, and photographic city cards.

import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Info, MapPin } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { Badge } from '../ui/Card.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { buildContactUrl, buildDestinationPageUrl, buildPlanTripUrl } from '../../config/routes.js';
import { getCitySlug, getStateMeta, getStateSlug, getStateTotals } from '../../domain/exploreIndia.js';

export default function ExploreStateView({
  stateObj,
  stateIndex,
  totalStatesCount,
  resolveCityImg,
  selectedPlaces,
  onSelectCity,
  onBackToRegions,
}) {
  const meta = getStateMeta(stateObj.state);
  const stateSlug = getStateSlug(stateObj.state);
  const totals = getStateTotals(stateObj);
  const heroImg = stateObj.image || '';

  return (
    <div className="space-y-6">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToRegions}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full text-xs font-semibold bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] hover:bg-[#E6EFE9] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to All Regions
        </button>
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#566A62]">
          {meta.region} · {String(stateIndex + 1).padStart(2, '0')} of {totalStatesCount}
        </span>
      </div>

      {/* State Hero Card */}
      <div className="rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_12px_32px_-12px_rgba(11,39,34,0.14)]">
        <div className="relative h-[260px] sm:h-[320px] bg-[#123D36] overflow-hidden">
          <SafeImage
            src={heroImg}
            alt={stateObj.state}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,39,34,0.2) 0%, rgba(11,39,34,0.5) 55%, rgba(11,39,34,0.92) 100%)',
            }}
          />

          {/* Counts overlay */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <div className="rounded-xl bg-[#0B2722]/75 border border-[#E7BE7B]/35 px-3.5 py-2 text-center backdrop-blur-sm">
              <span className="block text-lg font-bold text-[#F8F5EF] leading-none">
                {totals.citiesCount}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#E7BE7B]">
                Cities
              </span>
            </div>
            <div className="rounded-xl bg-[#0B2722]/75 border border-[#E7BE7B]/35 px-3.5 py-2 text-center backdrop-blur-sm">
              <span className="block text-lg font-bold text-[#F8F5EF] leading-none">
                {totals.placesCount}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#E7BE7B]">
                Places
              </span>
            </div>
          </div>

          {/* Bottom title overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">{meta.administrativeLabel}</Badge>
              {stateObj.nickname && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D6E4DB]">
                  {stateObj.nickname}
                </span>
              )}
            </div>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#F8F5EF] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {stateObj.state}
            </h2>
            {stateObj.description && (
              <p className="text-sm text-[#D6E4DB] max-w-2xl leading-relaxed line-clamp-2">
                {stateObj.description}
              </p>
            )}
          </div>
        </div>

        {/* Meta, classification note, experiences, and clear non-error actions */}
        <div className="p-5 sm:p-6 space-y-4">
          {meta.classificationNote && (
            <div className="rounded-xl bg-[#FBF3E2] border border-[#E8CFA0] px-4 py-3 flex items-start gap-2.5 text-xs text-[#7A5212]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{meta.classificationNote}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {totals.topCategories.map(({ name, count }) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E6EFE9] text-[#123D36] text-[11px] font-semibold"
                >
                  {name} <span className="text-[#566A62]">({count})</span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <ButtonLink
                to={buildPlanTripUrl({ state: stateSlug })}
                variant="gold"
                size="sm"
              >
                Build Itinerary
              </ButtonLink>
              <ButtonLink
                to={buildDestinationPageUrl(stateSlug)}
                variant="outline"
                size="sm"
              >
                Full State Guide
              </ButtonLink>
              <ButtonLink
                to={buildContactUrl({ type: 'destination', destinationSlug: stateSlug })}
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Plan {stateObj.state} Trip
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      {/* City Discovery Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="type-eyebrow text-[#983E25] mb-1">Choose a City</p>
            <h3
              className="text-2xl font-bold text-[#172822]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {totals.citiesCount} {totals.citiesCount === 1 ? 'city' : 'cities'} in {stateObj.state}
            </h3>
          </div>
          <p className="text-xs text-[#566A62]">
            Select any city below to browse and add its attractions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {stateObj.cities.map((city) => {
            const citySlug = getCitySlug(city.name);
            const cityImg = resolveCityImg(citySlug, stateObj.image);
            const selectedCount = selectedPlaces.filter(
              (p) => p.city === city.name && p.state === stateObj.state
            ).length;

            return (
              <article
                key={citySlug}
                className="group rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#E4DFD5] hover:border-[#123D36] shadow-[0_6px_18px_-8px_rgba(18,61,54,0.08)] transition-all flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-[#123D36] overflow-hidden">
                  <SafeImage
                    src={cityImg}
                    alt={`${city.name}, ${stateObj.state}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/85 via-[#0B2722]/20 to-transparent"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {city.type && <Badge variant="gold">{city.type}</Badge>}
                  </div>
                  {selectedCount > 0 && (
                    <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B64E32] text-white text-[11px] font-bold">
                      <Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" />
                      {selectedCount} added
                    </div>
                  )}
                  <div className="absolute bottom-3 left-4 right-4 text-[#F8F5EF]">
                    <h4
                      className="text-xl font-bold leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {city.name}
                    </h4>
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#566A62] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
                      {(city.places || []).length} attractions to explore
                    </p>
                    {city.description && (
                      <p className="text-xs text-[#455A52] leading-relaxed line-clamp-2">
                        {city.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E4DFD5]">
                    <button
                      type="button"
                      onClick={() => onSelectCity(citySlug)}
                      className="min-h-[38px] px-4 rounded-full bg-[#123D36] hover:bg-[#1A5249] text-[#F8F5EF] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
                    >
                      Explore Attractions
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <Link
                      to={buildDestinationPageUrl(citySlug)}
                      className="text-xs font-semibold text-[#983E25] hover:underline underline-offset-2"
                    >
                      City Guide
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
