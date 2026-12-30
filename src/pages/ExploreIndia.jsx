// ExploreIndia.jsx — Phase 12 Complete Explore India Experience Transformation.
// Hierarchical Region -> State/UT -> City -> Attraction discovery & trip workspace
// using Phase 04 Forest Green / Terracotta / Champagne Gold / Warm Ivory tokens.
// Preserves all existing travel data, canonical IDs, inquiry contracts, validation, and PDF export.

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarRange,
  CheckCheck,
  Compass,
  Download,
  Headphones,
  ListChecks,
  Loader2,
  MapPin,
  X,
} from 'lucide-react';
import indiaDestinations from '../data/indiaDestinations.js';
import { getStateImageByName } from '../data/travelCatalog.js';
import { BANNER_IMAGE_MAP, resolveCityImage } from '../data/imageManifest.js';
import { ROUTES, buildContactUrl } from '../config/routes.js';
import { generateIndiaDestinationsPDF } from '../utils/generatePDF.js';
import { validateTripInquiry } from '../utils/validation.js';
import { buildAttractionSubmissionFields, ATTRACTION_INQUIRY_LABELS } from '../domain/inquiryContract.js';
import { submitInquiry } from '../services/inquiryService.js';
import {
  EXPLORE_REGIONS,
  computeExploreStats,
  filterStatesByCategory,
  filterStatesByRegion,
  getStateMeta,
  getStateSlug,
  getStateTotals,
  parseExploreParams,
  serializeExploreParams,
} from '../domain/exploreIndia.js';
import useTripSelection from '../hooks/useTripSelection.js';
import useAsyncStatus from '../hooks/useAsyncStatus.js';
import SafeImage from '../components/SafeImage.jsx';
import { Toast } from '../components/FeedbackState.jsx';
import TripSummaryCard from '../components/trip/TripSummaryCard.jsx';
import { Container, Section, SectionHeader } from '../components/ui/Layout.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Card.jsx';
import { Drawer } from '../components/ui/Overlays.jsx';
import ExploreHero from '../components/explore/ExploreHero.jsx';
import ExploreStateView from '../components/explore/ExploreStateView.jsx';
import ExploreCityView from '../components/explore/ExploreCityView.jsx';
import ExploreInquiryModal from '../components/explore/ExploreInquiryModal.jsx';

export default function ExploreIndia() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const workspaceRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [tripForm, setTripForm] = useState({
    days: '', travelers: '', vehicle: '', travelDate: '',
    hotelRequired: 'Yes', guideRequired: 'No',
    pickupLocation: '', specialRequirements: '',
  });
  const [customerForm, setCustomerForm] = useState({
    name: '', phone: '', whatsapp: '', email: '', city: '',
  });
  const [errors, setErrors] = useState({});
  const submission = useAsyncStatus('idle');

  // Shared canonical attraction selection persisted in sessionStorage
  const { selectedPlaces, togglePlace, removePlace, clearSelection, isSelected } = useTripSelection({
    persist: true,
  });

  // Strictly accurate live catalog statistics
  const stats = useMemo(() => computeExploreStats(indiaDestinations), []);

  // Validated hierarchical URL state (supports legacy ?state=Goa and ?region=&state=&city=&highlight=)
  const navState = useMemo(
    () => parseExploreParams(searchParams, indiaDestinations),
    [searchParams]
  );

  const updateExploreParams = useCallback(
    (patch, { replace = false } = {}) => {
      const next = {
        region: navState.region,
        category: navState.category,
        state: navState.stateSlug,
        city: navState.citySlug,
        highlight: '',
        ...patch,
      };
      setSearchParams(serializeExploreParams(next), { replace });
    },
    [navState, setSearchParams]
  );

  const scrollToWorkspace = useCallback(() => {
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  // Handle ?book=true backward-compatible link flag
  useEffect(() => {
    if (!navState.bookRequested) return;
    const next = new URLSearchParams(searchParams);
    next.delete('book');
    setSearchParams(next, { replace: true });
    if (selectedPlaces.length === 0) {
      setToast({
        message: 'Select at least one attraction for an attraction-based inquiry, or use the general inquiry link.',
        type: 'error',
      });
    } else {
      setFormOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  // Body scroll lock while inquiry modal is open
  useEffect(() => {
    if (!formOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [formOpen]);

  // Filtered state list for Level 1 browsing
  const visibleStates = useMemo(() => {
    let list = filterStatesByRegion(indiaDestinations, navState.region);
    if (navState.category) {
      list = filterStatesByCategory(list, navState.category);
    }
    return list;
  }, [navState.region, navState.category]);

  const activeStateIdx = useMemo(() => {
    if (!navState.stateObj) return -1;
    return indiaDestinations.findIndex((s) => s.state === navState.stateObj.state);
  }, [navState.stateObj]);

  const destinationLabel = useMemo(() => {
    if (selectedPlaces.length === 0) return '';
    const cities = [...new Set(selectedPlaces.map((p) => p.city))];
    return cities.slice(0, 2).join(', ') + (cities.length > 2 ? ` +${cities.length - 2} more` : '');
  }, [selectedPlaces]);

  // Navigation handlers
  const handleResetToAll = () => {
    updateExploreParams({ region: 'All Regions', category: '', state: '', city: '', highlight: '' });
  };

  const handleResetToState = () => {
    if (!navState.stateSlug) return;
    updateExploreParams({ state: navState.stateSlug, city: '', highlight: '' });
    scrollToWorkspace();
  };

  const handleSelectState = (stateObj) => {
    updateExploreParams({ state: getStateSlug(stateObj.state), city: '', highlight: '' });
    scrollToWorkspace();
  };

  const handleSelectCity = (citySlug) => {
    updateExploreParams({ city: citySlug, highlight: '' });
    scrollToWorkspace();
  };

  const handleSelectSuggestion = (item) => {
    setSearchQuery('');
    if (item.type === 'state') {
      updateExploreParams({ state: item.stateSlug, city: '', highlight: '', category: '' });
      scrollToWorkspace();
    } else if (item.type === 'city') {
      updateExploreParams({
        state: item.stateSlug,
        city: item.citySlug,
        highlight: '',
        category: '',
      });
      scrollToWorkspace();
    } else if (item.type === 'attraction') {
      updateExploreParams({
        state: item.stateSlug,
        city: item.citySlug,
        highlight: item.attractionName,
        category: '',
      });
      scrollToWorkspace();
    } else if (item.type === 'category') {
      updateExploreParams({
        region: 'All Regions',
        category: item.value,
        state: '',
        city: '',
        highlight: '',
      });
      scrollToWorkspace();
    }
  };

  // Single replaceable feedback toast on add/remove (never spams)
  const handleTogglePlace = (place, cityName, stateName) => {
    const alreadyPicked = isSelected(place.name, cityName, stateName);
    togglePlace(place, cityName, stateName);
    const nextCount = alreadyPicked
      ? Math.max(0, selectedPlaces.length - 1)
      : selectedPlaces.length + 1;
    setToast({
      message: alreadyPicked
        ? `Removed from your trip · ${nextCount} place${nextCount === 1 ? '' : 's'} selected`
        : `Added to your trip · ${nextCount} place${nextCount === 1 ? '' : 's'} selected`,
      type: 'success',
    });
  };

  const handleRemovePlace = (place) => {
    removePlace(place);
    const nextCount = Math.max(0, selectedPlaces.length - 1);
    setToast({
      message: `Removed ${place.name} · ${nextCount} place${nextCount === 1 ? '' : 's'} selected`,
      type: 'success',
    });
  };

  const handleClearSelection = () => {
    clearSelection();
    setToast({ message: 'Cleared your selected attractions.', type: 'success' });
  };

  const handleOpenBookingForm = () => {
    if (selectedPlaces.length === 0) {
      setToast({
        message: 'Select at least one attraction first, or send a general custom trip inquiry.',
        type: 'error',
      });
      return;
    }
    setFormOpen(true);
  };

  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;
    setIsGeneratingPDF(true);
    try {
      await new Promise((r) => setTimeout(r, 80));
      generateIndiaDestinationsPDF();
      setToast({ message: 'India Destinations PDF guide downloaded.', type: 'success' });
    } catch (err) {
      console.error('PDF generation failed:', err);
      setToast({ message: 'Could not generate the PDF guide. Please try again.', type: 'error' });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errs = validateTripInquiry(tripForm, customerForm);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setToast({ message: 'Please fix the highlighted fields.', type: 'error' });
      return;
    }
    if (selectedPlaces.length === 0) {
      setToast({ message: 'Please select at least one attraction first.', type: 'error' });
      return;
    }
    const payload = buildAttractionSubmissionFields({
      inquiryTypeLabel: ATTRACTION_INQUIRY_LABELS.MULTI_CITY,
      selectedPlaces,
      tripForm,
      customerForm,
    });
    await submission.run(() => submitInquiry(payload), {
      onSuccess: () => setFormOpen(false),
      onError: (err) => {
        console.error('Error submitting trip inquiry:', err.code);
        setToast({ message: 'Your inquiry was not sent. Please try again.', type: 'error' });
      },
    });
  };

  // Success screen (Phase 04 Forest Green / Warm Ivory / Champagne Gold)
  if (submission.isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-24 bg-[#F8F5EF] text-[#172822]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-lg w-full mx-auto rounded-3xl bg-[#FFFDFA] border border-[#D9D5CC] p-8 sm:p-10 shadow-[0_20px_48px_-16px_rgba(11,39,34,0.14)]"
        >
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-[#123D36] text-[#E7BE7B]">
            <CheckCheck className="w-10 h-10" aria-hidden="true" />
          </div>
          <h1
            className="text-3xl font-bold text-[#172822] mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Inquiry Received
          </h1>
          <p className="text-sm sm:text-base text-[#455A52] mb-6 leading-relaxed">
            Our team aims to contact you via phone or WhatsApp within 24 hours to review your itinerary and share exact pricing.
          </p>
          <div className="rounded-2xl p-4 sm:p-5 mb-7 text-left bg-[#E6EFE9] border border-[#C3D4C9]">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#123D36] mb-3">
              Selected attractions ({selectedPlaces.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedPlaces.map((p) => (
                <span
                  key={p.id}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FFFDFA] border border-[#C3D4C9] text-[#172822]"
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <ButtonLink to={ROUTES.HOME} variant="primary" size="md">
              Back to Home
            </ButtonLink>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                submission.reset();
                clearSelection();
                setFormOpen(false);
              }}
            >
              Explore More
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822] pb-24 lg:pb-0">
      {/* Replaceable Toast Notification */}
      <AnimatePresence>
        {toast && (
          <Toast
            key="explore-toast"
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      {/* 01–04. Breadcrumb, Editorial Hero, Live Catalog Stats, Grouped Search */}
      <ExploreHero
        heroImage={getStateImageByName('Rajasthan') || getStateImageByName('Kerala')}
        stats={stats}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        onSelectSuggestion={handleSelectSuggestion}
        states={indiaDestinations}
        onBrowseClick={scrollToWorkspace}
        onDownloadPDF={handleDownloadPDF}
        isGeneratingPDF={isGeneratingPDF}
        activeStateName={navState.stateObj?.state || null}
        activeCityName={navState.cityObj?.name || null}
        onResetToAll={handleResetToAll}
        onResetToState={handleResetToState}
      />

      {/* Invalid URL Parameter Recovery Notice */}
      {(navState.invalidState || navState.invalidCity) && (
        <Container className="pt-6">
          <div className="rounded-2xl bg-[#FBF3E2] border border-[#E8CFA0] px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#7A5212]">
            <p className="inline-flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {navState.invalidState
                ? 'We could not find that state or Union Territory in our catalog. Showing all available regions.'
                : 'We could not find that city under the selected state. Showing the state overview instead.'}
            </p>
            <Button variant="outline" size="sm" onClick={handleResetToAll}>
              Browse All Regions
            </Button>
          </div>
        </Container>
      )}

      {/* 05. Sticky Regional Navigation (Level 1) */}
      <div className="bg-[#FFFDFA] border-b border-[#E4DFD5] sticky top-[var(--nav-h)] z-20">
        <Container className="py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5" role="group" aria-label="Filter by Indian region">
            {EXPLORE_REGIONS.map((region) => {
              const count = stats.byRegion[region] || 0;
              if (region !== 'All Regions' && count === 0) return null;
              const active = !navState.stateObj && navState.region === region;
              return (
                <button
                  key={region}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    updateExploreParams({
                      region,
                      state: '',
                      city: '',
                      highlight: '',
                      category: '',
                    })
                  }
                  className={`min-h-[38px] px-4 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                    active
                      ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                      : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]'
                  }`}
                >
                  {region}
                  <span className={`ml-1.5 ${active ? 'text-[#E7BE7B]' : 'text-[#566A62]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </Container>
      </div>

      {/* 06–09. Hierarchical Discovery Workspace + Sticky Trip Workspace */}
      <section ref={workspaceRef} id="explore-workspace" className="scroll-mt-32 py-10 md:py-14">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
            {/* LEFT: Active Level (Regions Grid / State Detail / City Detail) */}
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                {navState.cityObj && navState.stateObj ? (
                  <motion.div
                    key={`city-${navState.stateSlug}-${navState.citySlug}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ExploreCityView
                      stateObj={navState.stateObj}
                      cityObj={navState.cityObj}
                      highlightAttraction={navState.highlightAttraction}
                      selectedPlaces={selectedPlaces}
                      isSelected={isSelected}
                      onTogglePlace={handleTogglePlace}
                      onBackToState={handleResetToState}
                      onBackToRegions={handleResetToAll}
                    />
                  </motion.div>
                ) : navState.stateObj ? (
                  <motion.div
                    key={`state-${navState.stateSlug}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ExploreStateView
                      stateObj={navState.stateObj}
                      stateIndex={activeStateIdx}
                      totalStatesCount={indiaDestinations.length}
                      resolveCityImg={resolveCityImage}
                      selectedPlaces={selectedPlaces}
                      onSelectCity={handleSelectCity}
                      onBackToRegions={handleResetToAll}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={`regions-${navState.region}-${navState.category}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    {/* Header / active category filter chip */}
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="type-eyebrow text-[#983E25] mb-1">
                          {navState.region}
                        </p>
                        <h2
                          className="text-2xl sm:text-3xl font-bold text-[#172822]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {visibleStates.length} {visibleStates.length === 1 ? 'region' : 'regions'} ready to explore
                        </h2>
                      </div>

                      {navState.category && (
                        <button
                          type="button"
                          onClick={() => updateExploreParams({ category: '' })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E6EFE9] border border-[#C3D4C9] text-xs font-semibold text-[#123D36] hover:bg-[#D6E4DB] cursor-pointer"
                        >
                          Category: {navState.category}
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {visibleStates.length === 0 ? (
                      <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-10 text-center space-y-3">
                        <p className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                          No matching states found
                        </p>
                        <p className="text-xs text-[#566A62]">
                          Reset the region or category filter to browse all {indiaDestinations.length} available entries.
                        </p>
                        <Button variant="outline" size="sm" onClick={handleResetToAll}>
                          Show All Regions
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {visibleStates.map((state) => {
                          const meta = getStateMeta(state.state);
                          const totals = getStateTotals(state);
                          const stateSlug = getStateSlug(state.state);
                          const stateImg = state.image || getStateImageByName(state.state);
                          const selectedInState = selectedPlaces.filter(
                            (p) => p.state === state.state
                          ).length;

                          return (
                            <article
                              key={stateSlug}
                              className="group rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#E4DFD5] hover:border-[#123D36] shadow-[0_8px_22px_-10px_rgba(18,61,54,0.1)] hover:shadow-[0_18px_36px_-12px_rgba(11,39,34,0.16)] transition-all flex flex-col"
                            >
                              <div className="relative aspect-[16/10] bg-[#123D36] overflow-hidden">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  aria-hidden="true"
                                  onClick={() => handleSelectState(state)}
                                  className="block w-full h-full cursor-pointer"
                                >
                                  <SafeImage
                                    src={stateImg}
                                    alt={state.state}
                                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                                  />
                                </button>
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/20 to-transparent pointer-events-none"
                                />
                                <div className="absolute top-3.5 left-3.5 pointer-events-none">
                                  <Badge variant="gold">{meta.administrativeLabel}</Badge>
                                </div>
                                {selectedInState > 0 && (
                                  <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#B64E32] text-white text-[11px] font-bold">
                                    {selectedInState} selected
                                  </div>
                                )}
                                <div className="absolute bottom-3.5 left-4 right-4 text-[#F8F5EF] pointer-events-none">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E7BE7B]">
                                    {meta.region}
                                  </p>
                                  <h3
                                    className="text-2xl font-bold leading-tight mt-0.5"
                                    style={{ fontFamily: 'var(--font-display)' }}
                                  >
                                    {state.state}
                                  </h3>
                                </div>
                              </div>

                              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                                <p className="text-xs sm:text-sm text-[#455A52] leading-relaxed line-clamp-2">
                                  {state.description}
                                </p>

                                <div className="space-y-4">
                                  <div className="flex items-center gap-5 text-xs font-semibold text-[#566A62]">
                                    <span>
                                      <strong className="text-[#172822]">{totals.citiesCount}</strong>{' '}
                                      {totals.citiesCount === 1 ? 'City' : 'Cities'}
                                    </span>
                                    <span>
                                      <strong className="text-[#172822]">{totals.placesCount}</strong>{' '}
                                      Attractions
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E4DFD5]">
                                    <button
                                      type="button"
                                      onClick={() => handleSelectState(state)}
                                      className="min-h-[38px] px-4 rounded-full bg-[#123D36] hover:bg-[#1A5249] text-[#F8F5EF] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
                                    >
                                      Explore {meta.administrativeLabel}
                                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <Link
                                      to={buildContactUrl({ type: 'destination', destinationSlug: stateSlug })}
                                      className="text-xs font-semibold text-[#983E25] hover:underline underline-offset-2"
                                    >
                                      Plan Trip
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT: Sticky Desktop Trip Workspace */}
            <aside aria-label="Selected trip workspace" className="hidden lg:block sticky top-[calc(var(--nav-h)+5.25rem)]">
              <TripSummaryCard
                selectedPlaces={selectedPlaces}
                removePlace={handleRemovePlace}
                onClearAll={handleClearSelection}
                subtitle={destinationLabel}
                showCity
                onScrollToForm={handleOpenBookingForm}
                generalInquiryHref={buildContactUrl({ type: 'custom' })}
              />
            </aside>
          </div>
        </Container>
      </section>

      {/* 10. India Guide PDF Band (preserves BANNER_IMAGE_MAP['explore-cta']) */}
      <Section tone="forest" spacing="lg" className="relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20" aria-hidden="true">
          <SafeImage
            src={BANNER_IMAGE_MAP['explore-cta']}
            alt=""
            sizes="100vw"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="type-eyebrow text-[#E7BE7B] inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
              Free Offline Guide
            </p>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#F8F5EF] leading-tight [text-wrap:balance]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Download the India Destinations PDF Guide
            </h2>
            <p className="text-sm sm:text-base text-[#D6E4DB] max-w-xl leading-relaxed">
              Formatted for reading offline: covers {stats.totalStates} states and {stats.totalUnionTerritories} Union Territories, {stats.totalCities} locations, and {stats.totalPlaces} tourist attractions currently listed in our catalog.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                variant="gold"
                size="md"
                loading={isGeneratingPDF}
                loadingText="Generating PDF…"
                leftIcon={!isGeneratingPDF ? <Download className="w-4 h-4" /> : <Loader2 className="w-4 h-4 animate-spin" />}
                onClick={handleDownloadPDF}
              >
                Download India Guide
              </Button>
              <ButtonLink
                to={buildContactUrl({ type: 'custom' })}
                variant="outline-inverse"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Plan a Custom Trip
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            {[
              { val: `${stats.totalStates}+${stats.totalUnionTerritories}`, label: 'States + UTs' },
              { val: stats.totalCities, label: 'Locations' },
              { val: stats.totalPlaces, label: 'Attractions' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-[#0B2722]/75 border border-[#E7BE7B]/30 p-4 text-center"
              >
                <span className="block text-2xl sm:text-3xl font-bold text-[#E7BE7B]" style={{ fontFamily: 'var(--font-display)' }}>
                  {item.val}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#D6E4DB]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 11 & 12. Supporting How-It-Works Strip */}
      <Section tone="sage" spacing="md">
        <SectionHeader
          eyebrow="How Planning Works"
          title="Three simple steps to your"
          accent="custom itinerary."
          align="center"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Discover & Shortlist',
              desc: 'Browse states, cities, or search specific attractions — tap Add to Trip on every place that catches your eye.',
              Icon: Compass,
            },
            {
              step: '02',
              title: 'Review Your List',
              desc: 'Open your trip workspace anytime on desktop or mobile to remove stops, clear selections, or add more cities.',
              Icon: CalendarRange,
            },
            {
              step: '03',
              title: 'Speak With Our Team',
              desc: 'Submit your shortlist or send a general inquiry. We confirm dates, pacing, stays, and pricing directly with you.',
              Icon: Headphones,
            },
          ].map(({ step, title, desc, Icon }) => (
            <div key={step} className="rounded-2xl bg-[#FFFDFA] border border-[#C3D4C9] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#123D36] text-[#E7BE7B] flex items-center justify-center">
                  <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className="text-xs font-bold text-[#983E25] tracking-[0.1em]">{step}</span>
              </div>
              <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                {title}
              </h3>
              <p className="text-sm text-[#455A52] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <ButtonLink to={ROUTES.DESTINATIONS} variant="outline" size="md" leftIcon={<MapPin className="w-4 h-4" />}>
            Browse Curated Destinations
          </ButtonLink>
        </div>
      </Section>

      {/* Mobile Compact Bottom Trip Bar (safe-area aware) */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B2722] border-t border-[#E7BE7B]/35 px-4 pt-2.5 flex items-center justify-between gap-3"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={() => setMobileSummaryOpen(true)}
          className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#123D36] border border-[#E7BE7B]/45 text-[#E7BE7B] flex items-center justify-center shrink-0">
            <ListChecks className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#E7BE7B]">
              Your Trip
            </span>
            <span className="block text-sm font-bold text-[#F8F5EF] truncate">
              {selectedPlaces.length === 0
                ? '0 Places Selected'
                : `${selectedPlaces.length} Place${selectedPlaces.length === 1 ? '' : 's'} Selected`}
            </span>
          </span>
        </button>

        {selectedPlaces.length > 0 ? (
          <Button variant="primary" size="sm" onClick={() => setMobileSummaryOpen(true)} className="shrink-0">
            Review Trip
          </Button>
        ) : (
          <ButtonLink to={buildContactUrl({ type: 'custom' })} variant="primary" size="sm" className="shrink-0">
            Plan Trip
          </ButtonLink>
        )}
      </div>

      {/* Accessible Mobile Trip Workspace Drawer */}
      <Drawer
        open={mobileSummaryOpen}
        onClose={() => setMobileSummaryOpen(false)}
        title={`Your Trip (${selectedPlaces.length})`}
        side="bottom"
      >
        <TripSummaryCard
          selectedPlaces={selectedPlaces}
          removePlace={handleRemovePlace}
          onClearAll={handleClearSelection}
          subtitle={destinationLabel}
          showCity
          generalInquiryHref={buildContactUrl({ type: 'custom' })}
          onScrollToForm={() => {
            setMobileSummaryOpen(false);
            setTimeout(handleOpenBookingForm, 160);
          }}
        />
      </Drawer>

      {/* Accessible Trip Inquiry Modal */}
      <ExploreInquiryModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        selectedPlaces={selectedPlaces}
        removePlace={handleRemovePlace}
        tripForm={tripForm}
        setTripForm={setTripForm}
        customerForm={customerForm}
        setCustomerForm={setCustomerForm}
        errors={errors}
        setErrors={setErrors}
        submission={submission}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
