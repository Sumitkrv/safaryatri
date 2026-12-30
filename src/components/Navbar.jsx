/**
 * Navbar.jsx — Phase 05 Premium Header & Navigation
 * Brand Identity: Forest Green · Warm Ivory · Champagne Gold · Terracotta
 * Typography: Playfair Display (wordmark) · Manrope (links & actions)
 */

import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  PhoneCall,
  ChevronDown,
  ArrowRight,
  Compass,
  MapPin,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { BUSINESS, telHref, mailHref, whatsappHref } from '../config/business.js';
import { ROUTES, buildContactUrl } from '../config/routes.js';
import {
  LOGO_MARK_SRC,
  LOGO_ALT,
  PRIMARY_NAV,
  DESTINATION_REGIONS,
  POPULAR_STATE_LINKS,
  PACKAGE_TIER_LINKS,
  PACKAGE_THEME_LINKS,
  getPlanTripHref,
  getNavActiveId,
} from '../config/navigation.js';
import { dropdownPanel, modalBackdrop, drawerPanel, accordionContent } from '../design-system/motion.js';
import useDialog from '../hooks/useDialog.js';

const shortPhone = BUSINESS.phoneDisplay.replace('+91 ', '');

function DestinationsPanel({ onNavigate }) {
  return (
    <div className="grid grid-cols-2 gap-6 p-5 w-[440px]">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7E5D1D] mb-3">
          By Region
        </p>
        <ul className="space-y-1">
          {DESTINATION_REGIONS.map((region) => (
            <li key={region.label}>
              <Link
                to={region.to}
                onClick={onNavigate}
                role="menuitem"
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#172822] hover:bg-[#E6EFE9] hover:text-[#123D36] transition-colors"
              >
                <span>{region.label}</span>
                <span className="text-[11px] font-semibold text-[#566A62]">{region.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-l border-[#E4DFD5] pl-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7E5D1D] mb-3">
          Popular States
        </p>
        <ul className="space-y-1">
          {POPULAR_STATE_LINKS.map((state) => (
            <li key={state.label}>
              <Link
                to={state.to}
                onClick={onNavigate}
                role="menuitem"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#172822] hover:bg-[#E6EFE9] hover:text-[#123D36] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B64E32] shrink-0" aria-hidden="true" />
                <span>{state.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-2 pt-3 border-t border-[#E4DFD5] flex items-center justify-between">
        <Link
          to={ROUTES.DESTINATIONS}
          onClick={onNavigate}
          role="menuitem"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D36] hover:text-[#983E25] transition-colors"
        >
          View all destinations <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
        <Link
          to={ROUTES.EXPLORE_INDIA}
          onClick={onNavigate}
          role="menuitem"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#455A52] hover:text-[#123D36] transition-colors"
        >
          <Compass className="w-3.5 h-3.5" aria-hidden="true" /> Full India guide
        </Link>
      </div>
    </div>
  );
}

function PackagesPanel({ onNavigate }) {
  return (
    <div className="p-5 w-[380px] space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7E5D1D] mb-2.5">
          Curated Tiers
        </p>
        <ul className="space-y-1">
          {PACKAGE_TIER_LINKS.map((pkg) => (
            <li key={pkg.label}>
              <Link
                to={pkg.to}
                onClick={onNavigate}
                role="menuitem"
                className="flex flex-col px-3 py-2 rounded-lg hover:bg-[#E6EFE9] transition-colors"
              >
                <span className="text-sm font-semibold text-[#172822]">{pkg.label}</span>
                <span className="text-xs text-[#566A62]">{pkg.meta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="pt-3 border-t border-[#E4DFD5]">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7E5D1D] mb-2">
          Custom Themes
        </p>
        <ul className="space-y-1">
          {PACKAGE_THEME_LINKS.map((theme) => (
            <li key={theme.label}>
              <Link
                to={theme.to}
                onClick={onNavigate}
                role="menuitem"
                className="block px-3 py-1.5 rounded-lg text-sm font-medium text-[#172822] hover:bg-[#E6EFE9] hover:text-[#123D36] transition-colors"
              >
                {theme.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="pt-3 border-t border-[#E4DFD5] flex items-center justify-between">
        <Link
          to={ROUTES.PACKAGES}
          onClick={onNavigate}
          role="menuitem"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D36] hover:text-[#983E25] transition-colors"
        >
          Compare all packages <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
        <Link
          to={buildContactUrl({ type: 'custom' })}
          onClick={onNavigate}
          role="menuitem"
          className="text-xs font-semibold text-[#983E25] hover:underline"
        >
          Build custom trip
        </Link>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'destinations' | 'packages' | null
  const [mobileSubmenu, setMobileSubmenu] = useState(null); // 'destinations' | 'packages' | null

  const location = useLocation();
  const headerRef = useRef(null);
  const menuRef = useDialog(mobileOpen, () => setMobileOpen(false));
  const closeTimerRef = useRef(null);

  const activeId = getNavActiveId(location.pathname);
  const planTripHref = getPlanTripHref(location.pathname);
  const isHome = location.pathname === ROUTES.HOME;
  const isTransparent = isHome && !scrolled && !openDropdown;

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 40);
  }, []);

  useEffect(() => {
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Close menus on any route navigation.
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setMobileSubmenu(null);
  }, [location.key]);

  // Lock body scroll when mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  // Escape & outside-click dismissal for desktop dropdowns.
  useEffect(() => {
    if (!openDropdown) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        const triggerId = `nav-trigger-${openDropdown}`;
        setOpenDropdown(null);
        document.getElementById(triggerId)?.focus();
      }
    };
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [openDropdown]);

  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const scheduleClose = () => {
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpenDropdown(null), 160);
  };

  const openMenuHover = (key) => {
    clearTimeout(closeTimerRef.current);
    setOpenDropdown(key);
  };

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const headerStateClass = isTransparent
    ? 'navbar-transparent'
    : isHome
      ? 'navbar-scrolled'
      : 'navbar-solid';

  return (
    <>
      <header ref={headerRef} className={`navbar-root ${headerStateClass}`}>
        <nav aria-label="Main navigation" className="navbar-inner">
          {/* ── Brand ── */}
          <Link
            to={ROUTES.HOME}
            onClick={scrollTop}
            className="navbar-logo-link"
            aria-label="Safar Hamara — Home"
          >
            <img
              src={LOGO_MARK_SRC}
              alt={LOGO_ALT}
              width="46"
              height="46"
              className="navbar-logo-img"
            />
            <div className="navbar-brand-text">
              <span className="navbar-brand-name">Safar Hamara</span>
              <span className="navbar-brand-tagline">Travel Agency</span>
            </div>
          </Link>

          {/* ── Desktop Nav Links ── */}
          <ul className="navbar-links" role="list">
            {PRIMARY_NAV.map((item) => {
              const isActive = activeId === item.id;
              const isExpanded = openDropdown === item.dropdown;

              if (item.dropdown) {
                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => openMenuHover(item.dropdown)}
                    onMouseLeave={scheduleClose}
                  >
                    <div className="inline-flex items-center gap-0.5">
                      <Link
                        to={item.path}
                        onClick={() => { setOpenDropdown(null); scrollTop(); }}
                        className={`navbar-link ${isActive ? 'navbar-link--active' : ''}`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.label}
                        {isActive && (
                          <motion.span
                            layoutId="nav-underline"
                            className="navbar-link-underline"
                            transition={{ duration: 0.24 }}
                          />
                        )}
                      </Link>
                      <button
                        id={`nav-trigger-${item.dropdown}`}
                        type="button"
                        aria-label={`Toggle ${item.label} menu`}
                        aria-expanded={Boolean(isExpanded)}
                        aria-haspopup="menu"
                        onClick={() => setOpenDropdown(isExpanded ? null : item.dropdown)}
                        className="p-1 text-[#F8F5EF]/80 hover:text-[#E7BE7B] transition-colors cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-[#E7BE7B]"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#E7BE7B]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          role="menu"
                          aria-label={`${item.label} submenu`}
                          {...dropdownPanel}
                          className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-[60]"
                          onMouseEnter={() => openMenuHover(item.dropdown)}
                          onMouseLeave={scheduleClose}
                        >
                          <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_24px_52px_-12px_rgba(11,39,34,0.34)] overflow-hidden">
                            {item.dropdown === 'destinations' ? (
                              <DestinationsPanel onNavigate={() => setOpenDropdown(null)} />
                            ) : (
                              <PackagesPanel onNavigate={() => setOpenDropdown(null)} />
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    onClick={scrollTop}
                    className={`navbar-link ${isActive ? 'navbar-link--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="navbar-link-underline"
                        transition={{ duration: 0.24 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ── Desktop Right Actions ── */}
          <div className="navbar-actions">
            <a
              href={telHref}
              className="navbar-phone-pill"
              aria-label={`Call us at ${BUSINESS.phoneDisplay}`}
            >
              <span className="navbar-phone-icon-wrap" aria-hidden="true">
                <PhoneCall size={13} strokeWidth={2.2} />
              </span>
              <span className="navbar-phone-text">
                <span className="navbar-phone-label">Call Us</span>
                <span className="navbar-phone-number">{shortPhone}</span>
              </span>
            </a>

            <Link
              to={planTripHref}
              onClick={scrollTop}
              className="navbar-cta-btn"
            >
              Plan My Trip
            </Link>
          </div>

          {/* ── Mobile Right Controls ── */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <Link
              to={planTripHref}
              onClick={scrollTop}
              className="hidden min-[380px]:inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
            >
              Plan Trip
            </Link>
            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="navbar-hamburger"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu-panel"
            >
              {mobileOpen ? (
                <X size={21} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Menu size={21} strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* ── Mobile Drawer Sheet ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="mobile-overlay-backdrop"
              {...modalBackdrop}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              id="mobile-menu-panel"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              className="mobile-menu-panel"
              {...drawerPanel('right')}
            >
              <div className="mobile-menu-header">
                <Link to={ROUTES.HOME} onClick={() => setMobileOpen(false)} className="mobile-menu-brand">
                  <img
                    src={LOGO_MARK_SRC}
                    alt={LOGO_ALT}
                    width="38"
                    height="38"
                    className="w-10 h-10 rounded-full bg-white p-0.5 object-contain border border-[#E7BE7B]/55"
                  />
                  <div>
                    <div className="mobile-brand-name">Safar Hamara</div>
                    <div className="mobile-brand-tagline">Travel Agency</div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="mobile-menu-close"
                  aria-label="Close navigation menu"
                >
                  <X size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="mobile-menu-divider" aria-hidden="true" />

              <nav aria-label="Mobile navigation" className="mobile-nav-links">
                {PRIMARY_NAV.map((item) => {
                  const isActive = activeId === item.id;
                  const isSubOpen = mobileSubmenu === item.dropdown;

                  if (item.dropdown) {
                    return (
                      <div key={item.id} className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Link
                            to={item.path}
                            onClick={scrollTop}
                            className={`mobile-nav-link flex-1 ${isActive ? 'mobile-nav-link--active' : ''}`}
                            aria-current={isActive ? 'page' : undefined}
                          >
                            <span className="mobile-nav-link-text">{item.label}</span>
                            {isActive && <span className="mobile-nav-active-dot" aria-hidden="true" />}
                          </Link>
                          <button
                            type="button"
                            aria-label={`${isSubOpen ? 'Collapse' : 'Expand'} ${item.label}`}
                            aria-expanded={Boolean(isSubOpen)}
                            onClick={() => setMobileSubmenu(isSubOpen ? null : item.dropdown)}
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#E7BE7B] bg-[#F8F5EF]/6 border border-[#E7BE7B]/20 cursor-pointer shrink-0"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${isSubOpen ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {isSubOpen && (
                            <motion.div {...accordionContent} className="overflow-hidden">
                              <div className="ml-3 pl-3 border-l border-[#E7BE7B]/30 py-2 space-y-3">
                                {item.dropdown === 'destinations' ? (
                                  <>
                                    <div>
                                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-1.5 px-2">
                                        By Region
                                      </p>
                                      {DESTINATION_REGIONS.map((r) => (
                                        <Link
                                          key={r.label}
                                          to={r.to}
                                          className="flex items-center justify-between px-2 py-2 text-sm text-[#D6E4DB] hover:text-white rounded-lg"
                                        >
                                          <span>{r.label}</span>
                                          <span className="text-xs text-[#E7BE7B]/80">{r.count}</span>
                                        </Link>
                                      ))}
                                    </div>
                                    <div>
                                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-1.5 px-2">
                                        Popular States
                                      </p>
                                      {POPULAR_STATE_LINKS.map((s) => (
                                        <Link
                                          key={s.label}
                                          to={s.to}
                                          className="block px-2 py-2 text-sm text-[#D6E4DB] hover:text-white rounded-lg"
                                        >
                                          {s.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div>
                                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-1.5 px-2">
                                        Curated Tiers
                                      </p>
                                      {PACKAGE_TIER_LINKS.map((p) => (
                                        <Link
                                          key={p.label}
                                          to={p.to}
                                          className="block px-2 py-2 text-sm text-[#D6E4DB] hover:text-white rounded-lg"
                                        >
                                          <span className="font-semibold block">{p.label}</span>
                                          <span className="text-xs text-[#D6E4DB]/70">{p.meta}</span>
                                        </Link>
                                      ))}
                                    </div>
                                    <div>
                                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-1.5 px-2">
                                        Custom Themes
                                      </p>
                                      {PACKAGE_THEME_LINKS.map((t) => (
                                        <Link
                                          key={t.label}
                                          to={t.to}
                                          className="block px-2 py-2 text-sm text-[#D6E4DB] hover:text-white rounded-lg"
                                        >
                                          {t.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={scrollTop}
                      className={`mobile-nav-link ${isActive ? 'mobile-nav-link--active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="mobile-nav-link-text">{item.label}</span>
                      {isActive && <span className="mobile-nav-active-dot" aria-hidden="true" />}
                    </Link>
                  );
                })}
              </nav>

              <div className="mobile-menu-divider" aria-hidden="true" />

              <div className="mobile-menu-actions">
                <Link to={planTripHref} onClick={scrollTop} className="mobile-cta-btn">
                  Plan My Trip
                </Link>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={telHref}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl bg-[#123D36] border border-[#E7BE7B]/25 text-xs font-semibold text-[#F8F5EF] hover:border-[#E7BE7B]/60 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                    Call Us
                  </a>
                  <a
                    href={whatsappHref('Hi Safar Hamara, I would like help planning a trip.')}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl bg-[#1E5C45] border border-[#E7BE7B]/25 text-xs font-semibold text-[#F8F5EF] hover:bg-[#174936] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>

                <div className="pt-1 space-y-1 text-center text-xs text-[#D6E4DB]/80">
                  <p className="font-semibold text-[#F8F5EF]">{BUSINESS.phoneDisplay}</p>
                  <a href={mailHref} className="inline-flex items-center gap-1.5 hover:text-[#E7BE7B]">
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" /> {BUSINESS.email}
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
