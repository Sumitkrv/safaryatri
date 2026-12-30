// Accessible Saved Destinations Drawer (Phase 10).
// Uses real sanitized local favorites only (no fake saved records, no auth required).
// Supports individual removal, empty state, and inline-confirmed Clear All.

import { useState, useEffect } from 'react';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { Drawer } from '../ui/Overlays.jsx';
import { Button, ButtonLink } from '../ui/Button.jsx';
import SafeImage from '../SafeImage.jsx';
import { getDestinationExploreHref, getDestinationInquiryHref } from './destinationHelpers.js';

export default function SavedDestinationsDrawer({
  open,
  onClose,
  savedDestinations,
  onRemove,
  onClearAll,
  onShowSavedInGrid,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) setConfirmClear(false);
  }, [open]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Saved Destinations (${savedDestinations.length})`}
      side="right"
    >
      {savedDestinations.length === 0 ? (
        <div className="py-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#E6EFE9] text-[#123D36] flex items-center justify-center mx-auto">
            <Heart className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              No saved destinations yet
            </p>
            <p className="text-sm text-[#566A62] mt-1">
              Tap the heart icon on any destination card to keep your shortlist handy across visits.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Back to Discovery
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 h-full">
          <p className="text-xs text-[#566A62] leading-relaxed">
            Stored locally in this browser (no personal details saved).
          </p>

          <ul className="space-y-3 flex-1">
            {savedDestinations.map((dest) => (
              <li
                key={dest.id}
                className="rounded-xl border border-[#E4DFD5] bg-[#FFFDFA] p-3 flex gap-3 items-start"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#123D36]">
                  <SafeImage src={dest.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#172822] truncate">{dest.name}</p>
                      <p className="text-xs text-[#566A62] truncate">
                        {dest.country} · {dest.durationDays} Nights
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(dest.id)}
                      aria-label={`Remove ${dest.name} from saved destinations`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#FAEDEC] hover:text-[#A2302B] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <ButtonLink
                      to={getDestinationExploreHref(dest)}
                      variant="link"
                      size="sm"
                      onClick={onClose}
                      rightIcon={<ArrowRight className="w-3 h-3" />}
                    >
                      Explore
                    </ButtonLink>
                    <ButtonLink
                      to={getDestinationInquiryHref(dest)}
                      variant="link"
                      size="sm"
                      onClick={onClose}
                    >
                      Enquire
                    </ButtonLink>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#E4DFD5] space-y-2.5">
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => {
                onShowSavedInGrid();
                onClose();
              }}
            >
              Filter Grid to Saved ({savedDestinations.length})
            </Button>

            {confirmClear ? (
              <div className="rounded-xl bg-[#FAEDEC] border border-[#E4BFBC] p-3 space-y-2">
                <p className="text-xs font-semibold text-[#A2302B]">
                  Remove all {savedDestinations.length} saved destinations?
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                  >
                    Yes, Clear All
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="ghost" size="sm" fullWidth onClick={() => setConfirmClear(true)}>
                Clear Saved List
              </Button>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
