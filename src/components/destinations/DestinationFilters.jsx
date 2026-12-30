// Accessible Multi-Select Filter Panel shared by desktop sidebar & mobile drawer (Phase 10).
// Supports OR within multi-select groups (Region, Travel Style) and AND across groups.

import { Heart, RotateCcw } from 'lucide-react';
import { FilterChip } from '../ui/Overlays.jsx';
import { Button } from '../ui/Button.jsx';
import { REGION_OPTIONS, STYLE_OPTIONS } from './destinationHelpers.js';
import { DURATION_FILTER_OPTIONS, SEASON_OPTIONS } from '../../domain/destinationFilters.js';

export default function DestinationFilters({
  selectedRegions,
  selectedTags,
  selectedDuration,
  selectedSeason,
  showSavedOnly,
  savedCount,
  hasFilters,
  onToggleRegion,
  onClearRegions,
  onToggleTag,
  onClearTags,
  onDurationChange,
  onSeasonChange,
  onToggleSavedOnly,
  onClearAll,
  onApplyMobile,
  resultCount,
}) {
  const realRegions = REGION_OPTIONS.filter((r) => r !== 'All');
  const realStyles = STYLE_OPTIONS.filter((s) => s.value !== 'All');

  return (
    <div className="space-y-6">
      {/* Saved toggle */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#566A62]">
          Your Saved List
        </legend>
        <button
          type="button"
          aria-pressed={showSavedOnly}
          onClick={onToggleSavedOnly}
          className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
            showSavedOnly
              ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
              : 'bg-[#FFFDFA] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Heart
              className={`w-4 h-4 ${showSavedOnly ? 'fill-[#E7BE7B] text-[#E7BE7B]' : 'text-[#983E25]'}`}
              aria-hidden="true"
            />
            Saved Only
          </span>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full tabular-nums ${
              showSavedOnly ? 'bg-[#E7BE7B] text-[#172822]' : 'bg-[#E6EFE9] text-[#123D36]'
            }`}
          >
            {savedCount}
          </span>
        </button>
      </fieldset>

      {/* Region (multi-select OR) */}
      <fieldset className="space-y-2.5">
        <div className="flex items-center justify-between">
          <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#566A62]">
            Region <span className="font-normal normal-case tracking-normal">(multi)</span>
          </legend>
          {selectedRegions.length > 0 && (
            <button type="button" onClick={onClearRegions} className="text-[11px] font-semibold text-[#983E25] hover:underline cursor-pointer">
              Any
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={selectedRegions.length === 0} onClick={onClearRegions}>
            All
          </FilterChip>
          {realRegions.map((region) => (
            <FilterChip
              key={region}
              active={selectedRegions.includes(region)}
              onClick={() => onToggleRegion(region)}
            >
              {region}
            </FilterChip>
          ))}
        </div>
      </fieldset>

      {/* Travel Style (multi-select OR) */}
      <fieldset className="space-y-2.5">
        <div className="flex items-center justify-between">
          <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#566A62]">
            Travel Style <span className="font-normal normal-case tracking-normal">(multi)</span>
          </legend>
          {selectedTags.length > 0 && (
            <button type="button" onClick={onClearTags} className="text-[11px] font-semibold text-[#983E25] hover:underline cursor-pointer">
              Any
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={selectedTags.length === 0} onClick={onClearTags}>
            All
          </FilterChip>
          {realStyles.map((style) => (
            <FilterChip
              key={style.value}
              active={selectedTags.includes(style.value)}
              onClick={() => onToggleTag(style.value)}
            >
              {style.label}
            </FilterChip>
          ))}
        </div>
      </fieldset>

      {/* Duration (nights, single-select) */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#566A62]">
          Duration (Nights)
        </legend>
        <div className="flex flex-wrap gap-2">
          {DURATION_FILTER_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              active={selectedDuration === opt.value}
              onClick={() => onDurationChange(opt.value)}
            >
              {opt.value === 'All' ? 'Any' : opt.label}
            </FilterChip>
          ))}
        </div>
      </fieldset>

      {/* Best Season (single-select matched against real bestSeason ranges) */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#566A62]">
          Travel Season
        </legend>
        <div className="flex flex-wrap gap-2">
          {SEASON_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              active={selectedSeason === opt.value}
              onClick={() => onSeasonChange(opt.value)}
            >
              {opt.value === 'All' ? 'Any' : opt.label}
            </FilterChip>
          ))}
        </div>
      </fieldset>

      {/* Footer actions (only rendered when needed so no orphan divider appears) */}
      {(hasFilters || onApplyMobile) && (
        <div className="pt-4 border-t border-[#E4DFD5] flex flex-col gap-2.5">
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={onClearAll}
            >
              Clear All Filters
            </Button>
          )}
          {onApplyMobile && (
            <Button variant="primary" size="md" fullWidth onClick={onApplyMobile}>
              Show {typeof resultCount === 'number' ? `${resultCount} ` : ''}Result{resultCount === 1 ? '' : 's'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
