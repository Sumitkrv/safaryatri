// Floating WhatsApp quick-support widget (Phase 19).
// Offers context-aware click-to-chat prompts labeled honestly as WhatsApp chat (no automated bot).
// Automatically hides on /contact, /inquiry*, /admin*, and small-screen sticky-bar pages.

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X, ArrowUpRight } from 'lucide-react';
import { BUSINESS, whatsappHref } from '../config/business.js';
import { ROUTES } from '../config/routes.js';
import { travelCatalog } from '../data/travelCatalog.js';

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  // Hide on Contact, Inquiry, and Admin routes so it never obstructs forms or CRM controls.
  if (
    pathname === ROUTES.CONTACT ||
    pathname === ROUTES.INQUIRY ||
    pathname.startsWith('/inquiry/') ||
    pathname === ROUTES.ADMIN ||
    pathname.startsWith('/admin/')
  ) {
    return null;
  }

  const cityMatch = pathname.match(/^\/destination\/([^/]+)$/);
  const detailMatch = pathname.match(/^\/destinations\/([^/]+)$/);
  const pkgDetailMatch = pathname.match(/^\/packages\/([^/]+)$/);
  const city = cityMatch ? travelCatalog.citiesBySlug.get(decodeURIComponent(cityMatch[1])) : null;
  const pkg = pkgDetailMatch ? travelCatalog.packagesBySlug.get(decodeURIComponent(pkgDetailMatch[1])) : null;
  const destSlug = detailMatch ? decodeURIComponent(detailMatch[1]).replace(/-/g, ' ') : '';
  const isPlanTrip = pathname === ROUTES.PLAN_TRIP;
  const hideOnMobileSticky =
    pathname === ROUTES.EXPLORE_INDIA ||
    Boolean(cityMatch) ||
    Boolean(detailMatch) ||
    Boolean(pkgDetailMatch);

  const contextLabel = pkg?.name || (city ? `${city.name}, ${city.stateName}` : destSlug);
  const quickActions = [
    {
      label: 'Ask about a tour',
      desc: contextLabel ? `Details on ${contextLabel}` : 'Routes, stays & ideal seasons',
      msg: contextLabel
        ? `Hello Safar Hamara,\n\nI am interested in ${contextLabel}.\n\nPlease share availability and itinerary details.`
        : 'Hello Safar Hamara,\n\nI would like to ask about your India tour options.',
    },
    {
      label: 'Customize my trip',
      desc: 'Build a multi-city itinerary',
      msg: contextLabel
        ? `Hello Safar Hamara,\n\nI would like to customize a trip including ${contextLabel}. Please help me plan the days and transport.`
        : 'Hello Safar Hamara,\n\nI would like help creating a custom India itinerary.',
    },
    {
      label: 'Request a quotation',
      desc: 'Personalized pricing guidance',
      msg: contextLabel
        ? `Hello Safar Hamara,\n\nPlease share a personalized quotation for ${contextLabel}.\n\nTravel dates: [TBD]\nNumber of travelers: [TBD]`
        : 'Hello Safar Hamara,\n\nPlease share a personalized quotation for an India trip.\n\nPreferred destination: [TBD]\nTravel dates: [TBD]\nTravelers: [TBD]',
    },
    {
      label: 'General assistance',
      desc: 'Speak with our travel team',
      msg: 'Hello Safar Hamara,\n\nI have a quick question about planning travel across India.',
    },
  ];

  return (
    <div
      ref={containerRef}
      className={`fixed z-[40] flex-col items-end gap-3 ${
        isPlanTrip ? 'hidden xl:flex' : hideOnMobileSticky ? 'hidden lg:flex' : 'flex'
      }`}
      style={{
        bottom: 'max(0.875rem, env(safe-area-inset-bottom))',
        right: 'max(0.875rem, env(safe-area-inset-right))',
      }}
    >
      {open && (
        <section
          id="wa-support-panel"
          role="dialog"
          aria-label="WhatsApp travel support"
          className="w-[min(300px,calc(100vw-2rem))] rounded-2xl bg-[#FFFDFA] border border-[#C3D4C9] shadow-[0_20px_44px_-12px_rgba(11,39,34,0.4)] overflow-hidden"
        >
          <div className="bg-[#123D36] text-[#F8F5EF] px-4 py-3.5 flex items-start justify-between gap-2 border-b border-[#E7BE7B]/35">
            <div>
              <p className="text-sm font-bold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                Safar Hamara Support
              </p>
              <p className="text-[11px] text-[#D6E4DB] mt-0.5">{BUSINESS.phoneDisplay}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close WhatsApp options"
              className="w-7 h-7 rounded-full hover:bg-[#1E534A] flex items-center justify-center text-[#D6E4DB] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="p-3 space-y-1.5">
            <p className="text-[11px] text-[#566A62] px-1 pb-1">
              Opens WhatsApp chat (no automated bot). {BUSINESS.responseExpectation}
            </p>
            {quickActions.map((act) => (
              <a
                key={act.label}
                href={whatsappHref(act.msg)}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-[#F8F5EF] hover:bg-[#E6EFE9] border border-[#E4DFD5] transition-colors group"
              >
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-[#123D36]">{act.label}</span>
                  <span className="block text-[11px] text-[#566A62] truncate">{act.desc}</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#1E5C45] shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      <button
        ref={triggerRef}
        type="button"
        aria-label="Chat with Safar Hamara on WhatsApp"
        aria-expanded={open}
        aria-controls="wa-support-panel"
        onClick={() => setOpen((v) => !v)}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1E5C45] hover:bg-[#174936] text-[#F8F5EF] border border-[#E7BE7B]/45 shadow-[0_12px_28px_-8px_rgba(11,39,34,0.45)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
      >
        {open ? <X className="w-5 h-5" aria-hidden="true" /> : <WhatsAppIcon />}
      </button>
    </div>
  );
}
