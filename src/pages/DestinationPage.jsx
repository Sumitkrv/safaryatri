import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Calendar, Users, ArrowLeft, Star, Clock, Hotel,
  Activity, Compass, Camera, ChevronRight, Search, Sparkles,
  Mountain, ExternalLink, Heart, Share2, Info, CheckCircle2, X,
  Check, Plus, Minus, Send, Phone, Mail, MessageCircle,
  Car, Home, User, FileText, Loader2, AlertCircle, CheckCheck,
  ChevronDown, Trash2, ListChecks
} from 'lucide-react';
import { useState, useMemo, useRef, useEffect } from 'react';
import indiaDestinations from '../data/indiaDestinations';
import { getCityBySlug, popularDestinations, popularHref } from '../utils/searchDestinations';
import SafeImage from '../components/SafeImage';
import { Field, RadioGroup } from '../components/FormField';
import { Toast, ErrorNotice } from '../components/FeedbackState.jsx';
import { StyledInput, StyledSelect, StyledTextarea, FormSection } from '../components/trip/TripFormControls.jsx';
import TripSummaryCard from '../components/trip/TripSummaryCard.jsx';
import { getAttractionTypeColor, getAttractionTypeIcon } from '../components/trip/attractionTypes.js';
import useTripSelection from '../hooks/useTripSelection.js';
import useAsyncStatus from '../hooks/useAsyncStatus.js';
import { validateTripInquiry, todayISO } from '../utils/validation.js';
import { buildAttractionSubmissionFields, ATTRACTION_INQUIRY_LABELS } from '../domain/inquiryContract.js';
import { submitInquiry, getInquiryErrorMessage } from '../services/inquiryService.js';
import { ROUTES, buildDestinationDetailUrl } from '../config/routes.js';

// ─── Animation helpers ────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

// ─── Main Component ────────────────────────────────────────────
export default function DestinationPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const date = searchParams.get('date') || '';
  const guests = searchParams.get('guests') || '2 Guests';

  const city = useMemo(() => getCityBySlug(slug, indiaDestinations), [slug]);

  // ── Tab state ──────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('planner');

  // ── Place filter ───────────────────────────────────────────
  const [placeFilter, setPlaceFilter] = useState('All');

  // ── Selected places (strictly scoped to this city — no cross-city leak) ──
  const { selectedPlaces, togglePlace, removePlace, clearSelection, isSelected } = useTripSelection({
    persist: false,
    scopeCityId: city?.id || slug,
  });

  // ── Dynamic page title ─────────────────────────────────────
  useEffect(() => {
    const previous = document.title;
    document.title = city
      ? `${city.name}, ${city.state} | Safar Hamara`
      : 'Destination Not Found | Safar Hamara';
    return () => { document.title = previous; };
  }, [city]);

  // ── Share ─────────────────────────────────────────────────
  const [shareMsg, setShareMsg] = useState('');

  // ── Trip requirements ──────────────────────────────────────
  const [tripForm, setTripForm] = useState({
    days: '',
    travelDate: '',
    travelers: '',
    vehicle: '',
    hotelRequired: 'Yes',
    guideRequired: 'No',
    pickupLocation: '',
    specialRequirements: '',
  });

  // ── Customer details ───────────────────────────────────────
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    city: '',
  });

  // ── Form errors ────────────────────────────────────────────
  const [errors, setErrors] = useState({});

  // ── Submission state ───────────────────────────────────────
  const submission = useAsyncStatus('idle');
  const [toast, setToast] = useState(null);

  // ── Mobile summary open ────────────────────────────────────
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  if (!city) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: '#F8FAFC' }}>
        <meta name="robots" content="noindex" />
        <motion.div {...fadeUp(0)} className="text-center max-w-md">
          <div className="text-7xl mb-6">🔍</div>
          <h1 className="text-3xl font-bold text-slate-800 mb-3">Destination Not Found</h1>
          <p className="text-slate-500 mb-8">
            We couldn't find <strong>"{slug}"</strong>. Try searching for a different destination.
          </p>
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {popularDestinations.slice(0, 6).map((d) => (
              <Link key={d} to={popularHref(d)}>
                <motion.span
                  whileHover={{ scale: 1.06 }}
                  className="px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
                  style={{ background: '#123D36', color: '#fff' }}
                >
                  {d}
                </motion.span>
              </Link>
            ))}
          </div>
          <Link to={ROUTES.HOME}>
            <button className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl font-semibold text-white"
              style={{ background: '#123D36' }}>
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>
          </Link>
        </motion.div>
      </div>
    );
  }

  // ── Derived data ───────────────────────────────────────────
  const placeTypes = ['All', ...new Set(city.places.map((p) => (p.type || '').split('/')[0]))];
  const filteredPlaces = placeFilter === 'All'
    ? city.places
    : city.places.filter((p) => (p.type || '').includes(placeFilter));

  // ── Share handler ──────────────────────────────────────────
  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setShareMsg('Link copied!');
      setTimeout(() => setShareMsg(''), 2000);
    });
  };

  // ── Submission ─────────────────────────────────────────────
  const handleSubmit = async (event) => {
    event.preventDefault();
    const errs = validateTripInquiry(tripForm, customerForm);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setToast({ message: 'Please fix the highlighted fields before submitting.', type: 'error' });
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    if (selectedPlaces.length === 0) {
      setToast({ message: 'Please select at least one attraction to visit.', type: 'error' });
      return;
    }

    const payload = buildAttractionSubmissionFields({
      inquiryTypeLabel: ATTRACTION_INQUIRY_LABELS.SINGLE_CITY,
      selectedPlaces,
      tripForm,
      customerForm,
      singleCity: city,
    });

    await submission.run(() => submitInquiry(payload), {
      onError: (err) => {
        console.error('Error submitting destination inquiry:', err.code);
        setToast({ message: 'Your inquiry was not sent. Please try again.', type: 'error' });
      },
    });
  };

  const tabs = [
    { id: 'planner', label: 'Plan My Trip', icon: <ListChecks className="w-4 h-4" /> },
    { id: 'nearby', label: 'Nearby', icon: <Compass className="w-4 h-4" /> },
  ];

  // ══════════════════════════════════════════════════════════════
  // SUCCESS STATE
  // ══════════════════════════════════════════════════════════════
  if (submission.isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: '#F8FAFC' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-lg w-full mx-auto"
        >
          {/* Success icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 14 }}
            className="w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-8"
            style={{ background: '#123D36', boxShadow: '0 20px 60px rgba(11,39,34,0.35)' }}
          >
            <CheckCheck className="w-14 h-14 text-white" />
          </motion.div>

          <h1 className="text-3xl font-extrabold text-slate-800 mb-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Thank You! 🎉
          </h1>
          <p className="text-lg font-semibold text-slate-600 mb-3">Your trip inquiry has been sent successfully.</p>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Our travel expert will contact you shortly via <strong>phone or WhatsApp</strong> to discuss your
            itinerary and pricing for <strong>{city.name}</strong>.
          </p>

          {/* Selected places recap */}
          <div className="rounded-2xl p-5 mb-8 text-left" style={{ background: '#E6EFE9', border: '1px solid #C3D4C9' }}>
            <p className="text-sm font-semibold text-[#123D36] mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Your selected attractions ({selectedPlaces.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedPlaces.map(p => (
                <span key={p.id} className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: '#D6E4DB', color: '#123D36' }}>
                  ✓ {p.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={ROUTES.HOME}>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-3 rounded-full font-semibold text-white"
                style={{ background: '#123D36' }}
              >
                Back to Home
              </motion.button>
            </Link>
            <Link to={ROUTES.DESTINATIONS}>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-3 rounded-full font-semibold text-slate-600"
                style={{ background: '#fff', border: '1.5px solid #E2E8F0' }}
              >
                Explore More Destinations
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // MAIN PAGE
  // ══════════════════════════════════════════════════════════════
  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh' }}>

      {/* ─── Toast ───────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <Toast
            key="toast"
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      {/* ─── Hero Banner ─────────────────────────────────── */}
      <section className="relative h-[65vh] min-h-[400px] flex flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 z-10"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.30) 55%, rgba(0,0,0,0.15) 100%)' }} />
          <SafeImage
            src={city.stateImage}
            alt={city.name}
            loading="eager"
            sizes="100vw"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Back button */}
        <div className="absolute left-6 z-20" style={{ top: 'calc(var(--nav-h) + 12px)' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white"
            style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </motion.button>
        </div>

        {/* Share button */}
        <div className="absolute right-6 z-20" style={{ top: 'calc(var(--nav-h) + 12px)' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 h-10 rounded-full text-sm font-medium text-white"
            style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            {shareMsg ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
            {shareMsg || 'Share'}
          </motion.button>
        </div>

        {/* Destination info */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 pb-10">
          <motion.div {...fadeUp(0.1)}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-2xl">{city.stateIcon}</span>
              <span className="text-white/70 text-sm font-medium">{city.state}</span>
              <span className="text-white/40">•</span>
              <span
                className="px-3 py-0.5 rounded-full text-xs font-semibold text-white"
                style={{ background: 'rgba(18,61,54,0.82)', border: '1px solid rgba(231,190,123,0.55)' }}
              >
                {city.type}
              </span>
            </div>
            <h1
              className="text-white font-extrabold leading-none mb-4"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontFamily: 'Outfit, sans-serif', letterSpacing: '-1.5px' }}
            >
              {city.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-white"
                style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}>
                <MapPin className="w-3.5 h-3.5 text-[#E7BE7B]" />
                {city.places.length} Attractions
              </div>
              {selectedPlaces.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium"
                  style={{ background: 'rgba(18,61,54,0.82)', border: '1px solid rgba(231,190,123,0.55)', color: '#F8F5EF', backdropFilter: 'blur(8px)' }}
                >
                  <Check className="w-3.5 h-3.5" />
                  {selectedPlaces.length} Selected
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Sticky Tab Bar ─────────────────────────────── */}
      <div className="sticky z-30 shadow-md" style={{ top: 'var(--nav-h)', background: '#FFFDFA', borderBottom: '1px solid #E4DFD5' }}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-1.5 px-5 py-4 text-sm font-semibold whitespace-nowrap transition-all relative shrink-0"
                style={{ color: activeTab === tab.id ? '#123D36' : '#566A62' }}
              >
                {tab.icon}
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t"
                    style={{ background: '#123D36' }}
                  />
                )}
              </button>
            ))}
          </div>
          {/* Mobile: show selected count badge */}
          {selectedPlaces.length > 0 && (
            <button
              className="flex lg:hidden items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold text-white shrink-0"
              style={{ background: '#123D36' }}
              onClick={() => setMobileSummaryOpen(true)}
            >
              <ListChecks className="w-3.5 h-3.5" />
              {selectedPlaces.length} Place{selectedPlaces.length === 1 ? '' : 's'}
            </button>
          )}
        </div>
      </div>

      {/* ─── Content ─────────────────────────────────────── */}
      <AnimatePresence mode="wait">

        {/* ══ PLANNER TAB ══ */}
        {activeTab === 'planner' && (
          <motion.div
            key="planner"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            {/* ─── 2-column layout ───────────────────────── */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
              <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* ── LEFT: Attractions ──────────────────── */}
                <div className="flex-1 min-w-0">

                  {/* Header + filters */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">
                        🗺️ Select Places to Visit
                      </h2>
                      <p className="text-slate-500 text-sm mt-1">
                        Tap any attraction to add it to your trip
                      </p>
                    </div>
                    {selectedPlaces.length > 0 && (
                      <button
                        onClick={clearSelection}
                        className="flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:text-rose-600 transition-colors shrink-0"
                      >
                        <X className="w-3.5 h-3.5" /> Clear all
                      </button>
                    )}
                  </div>

                  {/* Filter pills */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {placeTypes.map((t) => (
                      <motion.button
                        key={t}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        id={`filter-${t}`}
                        onClick={() => setPlaceFilter(t)}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                        style={
                          placeFilter === t
                            ? { background: '#123D36', color: '#fff', boxShadow: '0 4px 12px rgba(18,61,54,0.28)' }
                            : { background: '#F1F5F9', color: '#64748B' }
                        }
                      >
                        {t === 'All' ? '🗺️ All' : `${getAttractionTypeIcon(t)} ${t}`}
                      </motion.button>
                    ))}
                  </div>

                  {/* Attraction cards grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredPlaces.map((place, i) => {
                      const col = getAttractionTypeColor(place.type);
                      const emoji = getAttractionTypeIcon(place.type);
                      const selected = isSelected(place.name, city.name, city.state);
                      return (
                        <motion.div
                          key={place.name}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          onClick={() => togglePlace(place, city.name, city.state)}
                          className="rounded-2xl p-4 flex flex-col gap-3 cursor-pointer relative overflow-hidden transition-all"
                          style={{
                            background: selected ? 'linear-gradient(135deg, #F8F5EF, #E6EFE9)' : '#FFFDFA',
                            border: selected ? '2px solid #123D36' : '1.5px solid #D9D5CC',
                            boxShadow: selected
                              ? '0 8px 28px rgba(18,61,54,0.14)'
                              : '0 2px 8px rgba(0,0,0,0.04)',
                          }}
                          whileHover={{
                            y: -3,
                            boxShadow: selected
                              ? '0 12px 36px rgba(18,61,54,0.20)'
                              : '0 8px 28px rgba(0,0,0,0.10)',
                          }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {/* Selection checkmark */}
                          <AnimatePresence>
                            {selected && (
                              <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                                className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ background: '#123D36' }}
                              >
                                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="flex items-start gap-3">
                            <span className="text-2xl shrink-0 mt-0.5">{emoji}</span>
                            <div className="min-w-0 flex-1">
                              <h3
                                className="font-bold leading-snug pr-6 transition-colors"
                                style={{ color: selected ? '#123D36' : '#1E293B' }}
                              >
                                {place.name}
                              </h3>
                              <span
                                className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                style={{ background: col.bg, color: col.text, border: `1px solid ${col.border}` }}
                              >
                                {place.type}
                              </span>
                            </div>
                          </div>
                          <p className="text-slate-500 text-xs leading-relaxed">{place.desc}</p>

                          {/* Add/Remove indicator */}
                          <div
                            className="flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold transition-all"
                            style={{
                              background: selected ? '#E6EFE9' : '#F8F5EF',
                              color: selected ? '#123D36' : '#455A52',
                              border: selected ? '1px solid #123D36' : '1px solid #D9D5CC',
                            }}
                          >
                            {selected ? (
                              <><Check className="w-3 h-3" /> Added to Trip</>
                            ) : (
                              <><Plus className="w-3 h-3" /> Add to Trip</>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* ── RIGHT: Sticky Trip Summary (desktop) ── */}
                <div className="hidden lg:block w-80 shrink-0">
                  <div className="sticky top-24">
                    <TripSummaryCard
                      subtitle={`${city.name}, ${city.state}`}
                      selectedPlaces={selectedPlaces}
                      removePlace={removePlace}
                      onScrollToForm={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* ─── Trip Requirements + Customer Details ──── */}
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">

              {/* Section divider */}
              <div className="flex items-center gap-4 mb-8">
                <div className="flex-1 h-px" style={{ background: '#E2E8F0' }} />
                <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold"
                  style={{ background: '#123D36', color: '#fff' }}>
                  <FileText className="w-4 h-4" /> Trip Details
                </div>
                <div className="flex-1 h-px" style={{ background: '#E2E8F0' }} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ── Trip Requirements ────────────────── */}
                <FormSection
                  icon={<Car className="w-5 h-5" />}
                  title="Trip Requirements"
                  subtitle="Tell us about your trip preferences"
                >
                  <div className="space-y-5">

                    <Field label="Number of Days" required error={errors.days}>
                      <StyledSelect
                        value={tripForm.days}
                        onChange={e => { setTripForm(p => ({ ...p, days: e.target.value })); setErrors(p => ({ ...p, days: '' })); }}
                        error={errors.days}
                      >
                        <option value="">Select duration</option>
                        {['1 Day', '2 Days', '3 Days', '4 Days', '5 Days', '1 Week', 'More than 1 Week'].map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </StyledSelect>
                    </Field>

                    <Field label="Number of Travelers" required error={errors.travelers}>
                      <StyledSelect
                        value={tripForm.travelers}
                        onChange={e => { setTripForm(p => ({ ...p, travelers: e.target.value })); setErrors(p => ({ ...p, travelers: '' })); }}
                        error={errors.travelers}
                      >
                        <option value="">Select travelers</option>
                        {['1', '2', '3', '4', '5', '6+'].map(n => (
                          <option key={n} value={n}>{n} {n === '1' ? 'Traveler' : 'Travelers'}</option>
                        ))}
                      </StyledSelect>
                    </Field>

                    <Field label="Vehicle Required" required error={errors.vehicle}>
                      <StyledSelect
                        value={tripForm.vehicle}
                        onChange={e => { setTripForm(p => ({ ...p, vehicle: e.target.value })); setErrors(p => ({ ...p, vehicle: '' })); }}
                        error={errors.vehicle}
                      >
                        <option value="">Select vehicle</option>
                        {['Sedan', 'SUV', 'Tempo Traveller', 'Luxury Car', 'Bus', 'No Vehicle Required'].map(v => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </StyledSelect>
                    </Field>

                    <Field label="Hotel Required">
                      <RadioGroup
                        name="hotelRequired"
                        options={['Yes', 'No']}
                        value={tripForm.hotelRequired}
                        onChange={v => setTripForm(p => ({ ...p, hotelRequired: v }))}
                      />
                    </Field>

                    <Field label="Guide Required">
                      <RadioGroup
                        name="guideRequired"
                        options={['Yes', 'No']}
                        value={tripForm.guideRequired}
                        onChange={v => setTripForm(p => ({ ...p, guideRequired: v }))}
                      />
                    </Field>

                    <Field label="Travel Date (Optional)" error={errors.travelDate}>
                      <StyledInput
                        type="date"
                        min={todayISO()}
                        value={tripForm.travelDate}
                        onChange={e => { setTripForm(p => ({ ...p, travelDate: e.target.value })); setErrors(p => ({ ...p, travelDate: '' })); }}
                        error={errors.travelDate}
                      />
                    </Field>

                    <Field label="Pickup Location" required error={errors.pickupLocation}>
                      <StyledInput
                        type="text"
                        placeholder="e.g. Jaipur Railway Station, Hotel Name..."
                        value={tripForm.pickupLocation}
                        onChange={e => { setTripForm(p => ({ ...p, pickupLocation: e.target.value })); setErrors(p => ({ ...p, pickupLocation: '' })); }}
                        error={errors.pickupLocation}
                      />
                    </Field>

                    <Field label="Special Requirements">
                      <StyledTextarea
                        placeholder="Any special requests, dietary needs, accessibility requirements, preferred activities..."
                        value={tripForm.specialRequirements}
                        onChange={e => setTripForm(p => ({ ...p, specialRequirements: e.target.value }))}
                      />
                    </Field>

                  </div>
                </FormSection>

                {/* ── Customer Details ──────────────────── */}
                <FormSection
                  icon={<User className="w-5 h-5" />}
                  title="Your Contact Details"
                  subtitle="We'll reach out via phone or WhatsApp"
                >
                  <div className="space-y-5">

                    <Field label="Full Name" required error={errors.name}>
                      <StyledInput
                        type="text"
                        placeholder="Your full name"
                        value={customerForm.name}
                        onChange={e => { setCustomerForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })); }}
                        error={errors.name}
                      />
                    </Field>

                    <Field label="Phone Number" required error={errors.phone}>
                      <StyledInput
                        type="tel"
                        placeholder="10-digit mobile number"
                        value={customerForm.phone}
                        onChange={e => { setCustomerForm(p => ({ ...p, phone: e.target.value })); setErrors(p => ({ ...p, phone: '' })); }}
                        error={errors.phone}
                        maxLength={20}
                        autoComplete="tel"
                      />
                    </Field>

                    <Field label="WhatsApp Number (Optional)" error={errors.whatsapp}>
                      <StyledInput
                        type="tel"
                        placeholder="If different from phone number"
                        value={customerForm.whatsapp}
                        onChange={e => { setCustomerForm(p => ({ ...p, whatsapp: e.target.value })); setErrors(p => ({ ...p, whatsapp: '' })); }}
                        error={errors.whatsapp}
                        maxLength={20}
                      />
                    </Field>

                    <Field label="Email Address" required error={errors.email}>
                      <StyledInput
                        type="email"
                        placeholder="your@email.com"
                        value={customerForm.email}
                        onChange={e => { setCustomerForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })); }}
                        error={errors.email}
                      />
                    </Field>

                    <Field label="Your City" required error={errors.city}>
                      <StyledInput
                        type="text"
                        placeholder="City you're traveling from"
                        value={customerForm.city}
                        onChange={e => { setCustomerForm(p => ({ ...p, city: e.target.value })); setErrors(p => ({ ...p, city: '' })); }}
                        error={errors.city}
                      />
                    </Field>

                    {/* Privacy note */}
                    <div className="rounded-xl px-4 py-3 flex items-start gap-2.5" style={{ background: '#E6EFE9', border: '1px solid #C3D4C9' }}>
                      <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#123D36' }} />
                      <p className="text-xs text-[#123D36] leading-relaxed">
                        Your inquiry is sent to our team through Web3Forms, a form delivery service, so that we can contact you about this trip.
                      </p>
                    </div>

                  </div>
                </FormSection>
              </div>

              {/* ── Submit Section ────────────────────────── */}
              <div className="mt-8">

                {/* Selected places recap before submit */}
                {selectedPlaces.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-2xl p-5 mb-6 flex items-start gap-3"
                    style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#EA580C' }} />
                    <div>
                      <p className="text-sm font-semibold text-orange-700">No attractions selected</p>
                      <p className="text-xs text-orange-600 mt-0.5">Scroll up and select at least one attraction to include in your inquiry.</p>
                    </div>
                  </motion.div>
                )}

                {selectedPlaces.length > 0 && (
                  <div className="rounded-2xl p-5 mb-6" style={{ background: '#E6EFE9', border: '1px solid #C3D4C9' }}>
                    <p className="text-sm font-semibold text-[#123D36] mb-3 flex items-center gap-2">
                      <ListChecks className="w-4 h-4" />
                      {selectedPlaces.length} attraction{selectedPlaces.length > 1 ? 's' : ''} in your trip inquiry
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedPlaces.map(p => (
                        <motion.span
                          key={p.id}
                          layout
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                          style={{ background: '#D6E4DB', color: '#123D36' }}
                        >
                          <Check className="w-3 h-3" /> {p.name}
                          <button type="button" onClick={() => removePlace(p)} aria-label={`Remove ${p.name}`} className="ml-0.5 hover:text-[#0B2722]">
                            <X className="w-3 h-3" />
                          </button>
                        </motion.span>
                      ))}
                    </div>
                  </div>
                )}

                {submission.isError && (
                  <ErrorNotice message={getInquiryErrorMessage(submission.error)} className="mb-4" />
                )}

                {/* Big submit button */}
                <motion.button
                  id="send-trip-inquiry-btn"
                  type="submit"
                  whileHover={{ scale: 1.02, boxShadow: '0 20px 60px rgba(11,39,34,0.35)' }}
                  whileTap={{ scale: 0.98 }}
                  disabled={submission.isLoading}
                  className="w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-3 transition-all"
                  style={{
                    background: submission.isLoading
                      ? 'linear-gradient(135deg, #94A3B8, #CBD5E1)'
                      : 'linear-gradient(135deg, #123D36 0%, #0B2722 100%)',
                    boxShadow: submission.isLoading ? 'none' : '0 8px 28px rgba(11,39,34,0.28)',
                    cursor: submission.isLoading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {submission.isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Loader2 className="w-5 h-5" />
                      </motion.div>
                      Sending Your Inquiry...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Trip Inquiry
                    </>
                  )}
                </motion.button>

                <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center gap-1.5">
                  <Phone className="w-3 h-3" />
                  Our expert will call or WhatsApp you within 24 hours
                </p>
              </div>
            </form>
          </motion.div>
        )}

        {/* ══ NEARBY TAB ══ */}
        {activeTab === 'nearby' && (
          <motion.div
            key="nearby"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-800">Nearby in {city.state}</h2>
                <p className="text-slate-500 text-sm mt-1">More places to explore in {city.stateIcon} {city.state}</p>
              </div>

              {city.nearbyCities && city.nearbyCities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {city.nearbyCities.map((nearby, i) => (
                    <motion.div
                      key={nearby.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08, duration: 0.45 }}
                      whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}
                      className="rounded-2xl overflow-hidden"
                      style={{ background: '#fff', border: '1px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
                    >
                      <div className="relative h-36 overflow-hidden">
                        <SafeImage src={nearby.stateImage} alt={nearby.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }} />
                        <div className="absolute bottom-3 left-4">
                          <h3 className="text-white font-bold text-lg">{nearby.name}</h3>
                          <span className="text-white/70 text-xs">{nearby.type}</span>
                        </div>
                      </div>
                      <div className="p-4 flex items-center justify-between">
                        <span className="text-sm text-slate-500">{nearby.places?.length || 0} attractions</span>
                        <Link to={buildDestinationDetailUrl(nearby.slug, { date, guests })}>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                            style={{ background: '#123D36' }}
                          >
                            Explore <ChevronRight className="w-3.5 h-3.5" />
                          </motion.button>
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-slate-400">
                  <Compass className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>No nearby cities found for this destination.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

      </AnimatePresence>

      {/* ─── Mobile Sticky Bottom Summary ────────────── */}
      {activeTab === 'planner' && (
        <>
          {/* Collapsed bottom bar */}
          <AnimatePresence>
            {selectedPlaces.length > 0 && !mobileSummaryOpen && (
              <motion.div
                initial={{ y: 80 }}
                animate={{ y: 0 }}
                exit={{ y: 80 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="fixed bottom-0 left-0 right-0 z-30 lg:hidden px-4 pt-2"
                style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
              >
                <button
                  type="button"
                  onClick={() => setMobileSummaryOpen(true)}
                  className="w-full rounded-2xl px-5 py-3.5 flex items-center justify-between text-[#F8F5EF] shadow-2xl border border-[#E7BE7B]/40"
                  style={{ background: 'linear-gradient(135deg, #123D36, #0B2722)', boxShadow: '0 -6px 28px rgba(11,39,34,0.35)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <ListChecks className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-medium opacity-80">Your Trip</p>
                      <p className="text-sm font-bold">{selectedPlaces.length} Place{selectedPlaces.length > 1 ? 's' : ''} Selected</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#E7BE7B]">
                    View <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Full-height mobile summary drawer */}
          <AnimatePresence>
            {mobileSummaryOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[89] lg:hidden"
                  style={{ background: 'rgba(11,39,34,0.6)' }}
                  onClick={() => setMobileSummaryOpen(false)}
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="fixed bottom-0 left-0 right-0 z-[90] lg:hidden rounded-t-3xl overflow-hidden bg-[#FFFDFA]"
                  style={{ maxHeight: '85dvh', overflowY: 'auto', paddingBottom: 'env(safe-area-inset-bottom)' }}
                >
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4DFD5]">
                    <h3 className="font-bold text-[#172822]">Your Trip</h3>
                    <button
                      type="button"
                      aria-label="Close trip summary"
                      onClick={() => setMobileSummaryOpen(false)}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F2EDE4] text-[#172822] hover:bg-[#E6EFE9]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-6">
                    <TripSummaryCard
                      subtitle={`${city.name}, ${city.state}`}
                      selectedPlaces={selectedPlaces}
                      removePlace={removePlace}
                      onScrollToForm={() => {
                        setMobileSummaryOpen(false);
                        setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 300);
                      }}
                    />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
