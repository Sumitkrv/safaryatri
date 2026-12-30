// TripPlanner.jsx — /plan-your-trip (Phase 14 Advanced Custom Itinerary Builder).
// 5-step workflow preserving incoming ?state=, ?city=, ?destination= context and
// existing STORAGE_KEYS.TRIP_SELECTION attractions without duplicating records.
// Persists strictly non-PII draft state in localStorage (STORAGE_KEYS.ITINERARY_DRAFT).

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, ListChecks } from 'lucide-react';
import { travelCatalog } from '../data/travelCatalog.js';
import { allPackageRecords } from '../data/packages.js';
import featuredDestinations from '../data/featuredDestinations.js';
import { resolvePackageDetail, buildPackageDraftFromModel } from '../domain/packageDetail.js';
import { DESTINATION_COORDS } from '../domain/destinationMapData.js';
import { ROUTES } from '../config/routes.js';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  removeStorage,
  isArrayOfStrings,
} from '../services/storageService.js';
import { submitInquiry } from '../services/inquiryService.js';
import useAsyncStatus from '../hooks/useAsyncStatus.js';
import {
  addAttractionToDraft,
  addCityToDraft,
  addDay,
  assignAttractionToDay,
  buildItineraryInquiryPayload,
  computeItineraryWarnings,
  createEmptyDraft,
  generateSuggestedSchedule,
  moveAttractionBetweenDays,
  removeAttractionFromDraft,
  removeCityFromDraft,
  removeDay,
  reorderAttractionInDay,
  reorderDays,
  sanitizeDraft,
  syncDaysToDuration,
  unassignAttraction,
  updateDayNote,
  validatePlannerStep,
} from '../domain/itineraryBuilder.js';
import { downloadPersonalizedItineraryPDF } from '../utils/generateItineraryPDF.js';
import { slugify } from '../domain/travelSchema.js';
import { Toast } from '../components/FeedbackState.jsx';
import { Container } from '../components/ui/Layout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Drawer } from '../components/ui/Overlays.jsx';
import PlannerStepper from '../components/planner/PlannerStepper.jsx';
import StepDestinations from '../components/planner/StepDestinations.jsx';
import StepDates from '../components/planner/StepDates.jsx';
import StepItinerary from '../components/planner/StepItinerary.jsx';
import StepPreferences from '../components/planner/StepPreferences.jsx';
import StepReview from '../components/planner/StepReview.jsx';
import PlannerSummaryRail from '../components/planner/PlannerSummaryRail.jsx';

export default function TripPlanner() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [maxVisited, setMaxVisited] = useState(1);
  const [stepErrors, setStepErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingPkgDraft, setPendingPkgDraft] = useState(null);
  const submission = useAsyncStatus('idle');

  const catalogMaps = useMemo(
    () => ({
      attractionsById: travelCatalog.attractionsById,
      citiesById: travelCatalog.citiesById,
      statesById: travelCatalog.statesById,
    }),
    []
  );

  // Restore non-PII draft + merge any incoming URL context or TRIP_SELECTION session attractions
  const [draft, setDraft] = useState(() => {
    const savedRaw = readStorage(STORAGE_KEYS.ITINERARY_DRAFT, null);
    let initial = savedRaw ? sanitizeDraft(savedRaw, catalogMaps) : createEmptyDraft();

    // Import existing sessionStorage attractions seamlessly
    const sessionIds = readStorage(STORAGE_KEYS.TRIP_SELECTION, [], {
      kind: 'session',
      validate: isArrayOfStrings,
    });
    for (const id of sessionIds) {
      const attr = travelCatalog.attractionsById.get(id);
      if (attr) initial = addAttractionToDraft(initial, attr);
    }

    // Apply incoming query context (?package=, ?state=, ?city=, ?destination=)
    const pkgParam = searchParams.get('package');
    const stateParam = searchParams.get('state') || searchParams.get('destination');
    const cityParam = searchParams.get('city');
    const hasExistingContent =
      initial.selectedAttractionIds.length > 0 || initial.selectedCityIds.length > 0 || initial.selectedStateIds.length > 0;

    if (pkgParam && !hasExistingContent) {
      const pkgModel = resolvePackageDetail(pkgParam, {
        rawPackages: allPackageRecords,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        featuredDestinations,
        coordsMap: DESTINATION_COORDS,
      });
      if (pkgModel) initial = buildPackageDraftFromModel(pkgModel, catalogMaps);
    } else if (cityParam) {
      const city = travelCatalog.citiesBySlug.get(slugify(cityParam));
      if (city) initial = addCityToDraft(initial, city);
    } else if (stateParam) {
      const targetSlug = slugify(stateParam);
      const state = travelCatalog.statesBySlug.get(targetSlug);
      const city = travelCatalog.citiesBySlug.get(targetSlug);
      if (city) initial = addCityToDraft(initial, city);
      else if (state && !initial.selectedStateIds.includes(state.id)) {
        initial = {
          ...initial,
          title: initial.selectedAttractionIds.length === 0 ? `${state.name} Custom Trip` : initial.title,
          selectedStateIds: [...initial.selectedStateIds, state.id],
        };
      }
    }

    return initial;
  });

  // Safe confirmation prompt when ?package= arrives while an existing trip draft is populated
  useEffect(() => {
    const pkgParam = searchParams.get('package');
    if (!pkgParam || draft.sourcePackageSlug === pkgParam) return;
    const hasContent =
      draft.selectedAttractionIds.length > 0 || draft.selectedCityIds.length > 0 || draft.selectedStateIds.length > 0;
    if (!hasContent) return;
    const pkgModel = resolvePackageDetail(pkgParam, {
      rawPackages: allPackageRecords,
      states: travelCatalog.states,
      cities: travelCatalog.cities,
      attractions: travelCatalog.attractions,
      featuredDestinations,
      coordsMap: DESTINATION_COORDS,
    });
    if (pkgModel) {
      setPendingPkgDraft(buildPackageDraftFromModel(pkgModel, catalogMaps));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Persist ONLY non-PII draft state on change
  useEffect(() => {
    writeStorage(STORAGE_KEYS.ITINERARY_DRAFT, draft);
  }, [draft]);

  const warnings = useMemo(
    () => computeItineraryWarnings(draft, catalogMaps),
    [draft, catalogMaps]
  );

  const patchDraft = useCallback((patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleCity = (city) => {
    setDraft((prev) =>
      prev.selectedCityIds.includes(city.id)
        ? removeCityFromDraft(prev, city.id, travelCatalog.attractionsById)
        : addCityToDraft(prev, city)
    );
    setStepErrors({});
  };

  const handleAddAttraction = (attr) => {
    setDraft((prev) => addAttractionToDraft(prev, attr));
    setStepErrors({});
  };

  const handleRemoveAttraction = (id) => {
    setDraft((prev) => removeAttractionFromDraft(prev, id));
  };

  const goToStep = (target) => {
    if (target > step) {
      const errs = validatePlannerStep(step, draft);
      setStepErrors(errs);
      if (Object.keys(errs).length > 0) {
        setToast({ message: Object.values(errs)[0], type: 'error' });
        return;
      }
    } else {
      setStepErrors({});
    }
    setStep(target);
    setMaxVisited((prev) => Math.max(prev, target));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;
    setIsGeneratingPDF(true);
    try {
      await new Promise((r) => setTimeout(r, 80));
      downloadPersonalizedItineraryPDF(draft, catalogMaps);
      setToast({ message: 'Personalized itinerary PDF downloaded.', type: 'success' });
    } catch (err) {
      console.error('Itinerary PDF failed:', err);
      setToast({ message: 'Could not generate the itinerary PDF. Please try again.', type: 'error' });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleSubmitQuote = async (customer) => {
    const payload = buildItineraryInquiryPayload(draft, customer, catalogMaps);
    await submission.run(() => submitInquiry(payload), {
      onError: () => {
        setToast({ message: 'Quotation request could not be sent. Please try again.', type: 'error' });
      },
    });
  };

  const handleResetConfirmed = () => {
    removeStorage(STORAGE_KEYS.ITINERARY_DRAFT);
    setDraft(createEmptyDraft());
    setStep(1);
    setMaxVisited(1);
    setStepErrors({});
    setConfirmReset(false);
    submission.reset();
    setToast({ message: 'Started a fresh trip draft.', type: 'success' });
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822] pb-24 xl:pb-0">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Compact Editorial Header */}
      <section className="bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-8 border-b border-[#E7BE7B]/25">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/90">
              <li><Link to={ROUTES.HOME} className="hover:text-[#E7BE7B]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" /></li>
              <li><span aria-current="page" className="font-semibold text-[#E7BE7B]">Plan Your Trip</span></li>
            </ol>
          </nav>

          <p className="type-eyebrow text-[#E7BE7B] mb-2">Interactive Itinerary Builder</p>
          <h1
            className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.12 }}
          >
            Design your custom India itinerary.
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#D6E4DB] max-w-2xl leading-relaxed">
            Combine multiple states, cities, and attractions into a day-by-day proposed plan — download a PDF or request a personalized quotation when ready.
          </p>
        </Container>
      </section>

      {/* Sticky 5-Step Progress Indicator */}
      <PlannerStepper currentStep={step} maxVisited={maxVisited} onStepSelect={goToStep} />

      {/* Safe Package Customization Confirmation (prevents overwriting an existing populated draft) */}
      {pendingPkgDraft && (
        <Container className="pt-6">
          <div
            role="alertdialog"
            aria-label="Confirm loading package into planner"
            className="rounded-2xl bg-[#E6EFE9] border border-[#123D36]/30 px-5 py-4 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm font-semibold text-[#172822]">
              You already have an active trip draft. Load <span className="text-[#123D36] font-bold">{pendingPkgDraft.sourcePackageName}</span> into the planner? (This does not modify the original package.)
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => setPendingPkgDraft(null)}>
                Keep Current Draft
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setDraft(pendingPkgDraft);
                  setPendingPkgDraft(null);
                  setStep(1);
                  setMaxVisited(1);
                  setStepErrors({});
                  setToast({ message: `Loaded ${pendingPkgDraft.sourcePackageName} as a custom draft.`, type: 'success' });
                }}
              >
                Load Package
              </Button>
            </div>
          </div>
        </Container>
      )}

      {/* Customizing Source Package Notice */}
      {draft.sourcePackageName && !pendingPkgDraft && (
        <Container className="pt-5">
          <p className="text-xs font-semibold text-[#123D36] bg-[#E6EFE9] border border-[#C3D4C9] rounded-xl px-4 py-2.5">
            Customizing a personal copy of <span className="font-bold">{draft.sourcePackageName}</span> — changes only affect your draft, never the published package.
          </p>
        </Container>
      )}

      {/* Confirm Reset Banner */}
      {confirmReset && (
        <Container className="pt-6">
          <div role="alertdialog" aria-label="Confirm starting a new trip" className="rounded-2xl bg-[#FAEDEC] border border-[#E4BFBC] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-[#A2302B]">
              Clear your current trip draft and start fresh? This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={handleResetConfirmed} className="min-h-[36px] px-4 rounded-full bg-[#A2302B] text-white text-xs font-semibold cursor-pointer">
                Clear &amp; Start New
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-[36px] px-4 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] text-[#172822] text-xs font-semibold cursor-pointer">
                Keep Editing
              </button>
            </div>
          </div>
        </Container>
      )}

      {/* Main Responsive Workspace */}
      <Container className="py-8 md:py-12">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
          <div className="min-w-0 space-y-6">
            {step === 1 && (
              <StepDestinations
                draft={draft}
                states={travelCatalog.states}
                cities={travelCatalog.cities}
                attractions={travelCatalog.attractions}
                citiesById={travelCatalog.citiesById}
                attractionsById={travelCatalog.attractionsById}
                error={stepErrors.destinations}
                onTitleChange={(title) => patchDraft({ title })}
                onToggleCity={handleToggleCity}
                onAddAttraction={handleAddAttraction}
                onRemoveAttraction={handleRemoveAttraction}
              />
            )}

            {step === 2 && (
              <StepDates
                draft={draft}
                errors={stepErrors}
                onChangeDraft={patchDraft}
                onDurationChange={(days) => setDraft((prev) => syncDaysToDuration(prev, days))}
              />
            )}

            {step === 3 && (
              <StepItinerary
                draft={draft}
                attractionsById={travelCatalog.attractionsById}
                statesById={travelCatalog.statesById}
                warnings={warnings}
                onSuggestSchedule={() => {
                  setDraft((prev) => generateSuggestedSchedule(prev, travelCatalog.attractionsById));
                  setToast({ message: 'Grouped selected stops by city (rule-based suggestion).', type: 'success' });
                }}
                onAddDay={() => setDraft((prev) => addDay(prev))}
                onRemoveDay={(dayId, opts) => setDraft((prev) => removeDay(prev, dayId, opts))}
                onReorderDay={(from, to) => setDraft((prev) => reorderDays(prev, from, to))}
                onAssignAttraction={(aid, did) => setDraft((prev) => assignAttractionToDay(prev, aid, did))}
                onUnassignAttraction={(aid) => setDraft((prev) => unassignAttraction(prev, aid))}
                onReorderAttraction={(did, from, to) => setDraft((prev) => reorderAttractionInDay(prev, did, from, to))}
                onMoveAttraction={(aid, did, idx) => setDraft((prev) => moveAttractionBetweenDays(prev, aid, did, idx))}
                onUpdateDayNote={(did, note) => setDraft((prev) => updateDayNote(prev, did, note))}
              />
            )}

            {step === 4 && (
              <StepPreferences
                draft={draft}
                errors={stepErrors}
                onChangeDraft={patchDraft}
              />
            )}

            {step === 5 && (
              <StepReview
                draft={draft}
                statesById={travelCatalog.statesById}
                citiesById={travelCatalog.citiesById}
                attractionsById={travelCatalog.attractionsById}
                isGeneratingPDF={isGeneratingPDF}
                submission={submission}
                onEditStep={goToStep}
                onDownloadPDF={handleDownloadPDF}
                onSubmitQuote={handleSubmitQuote}
              />
            )}

            {/* Step Back / Next Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E4DFD5]">
              {step > 1 ? (
                <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => goToStep(step - 1)}>
                  Previous Step
                </Button>
              ) : (
                <span />
              )}

              {step < 5 && (
                <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />} onClick={() => goToStep(step + 1)}>
                  {step === 4 ? 'Review Itinerary' : 'Next Step'}
                </Button>
              )}
            </div>
          </div>

          {/* Sticky Right Summary Rail (Desktop xl+) */}
          <div className="hidden xl:block sticky top-[calc(var(--nav-h)+5.25rem)]">
            <PlannerSummaryRail
              draft={draft}
              isGeneratingPDF={isGeneratingPDF}
              onDownloadPDF={handleDownloadPDF}
              onResetTrip={() => setConfirmReset(true)}
              onJumpToStep={goToStep}
            />
          </div>
        </div>
      </Container>

      {/* Mobile / Tablet Bottom Summary Bar */}
      <div
        className="xl:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B2722] border-t border-[#E7BE7B]/35 px-4 pt-2.5 flex items-center justify-between gap-3"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button type="button" onClick={() => setMobileRailOpen(true)} className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer">
          <span className="w-9 h-9 rounded-full bg-[#123D36] border border-[#E7BE7B]/45 text-[#E7BE7B] flex items-center justify-center shrink-0">
            <ListChecks className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#E7BE7B]">
              Step {step} of 5
            </span>
            <span className="block text-sm font-bold text-[#F8F5EF] truncate">
              {draft.durationDays}D · {draft.selectedAttractionIds.length} Stops
            </span>
          </span>
        </button>

        <Button variant="primary" size="sm" onClick={() => setMobileRailOpen(true)} className="shrink-0">
          Trip Summary
        </Button>
      </div>

      <Drawer open={mobileRailOpen} onClose={() => setMobileRailOpen(false)} title="Trip Summary" side="bottom">
        <PlannerSummaryRail
          draft={draft}
          isGeneratingPDF={isGeneratingPDF}
          onDownloadPDF={handleDownloadPDF}
          onResetTrip={() => {
            setMobileRailOpen(false);
            setConfirmReset(true);
          }}
          onJumpToStep={(s) => {
            setMobileRailOpen(false);
            goToStep(s);
          }}
        />
      </Drawer>
    </div>
  );
}
