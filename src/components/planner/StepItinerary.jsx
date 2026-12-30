// Step 3: Interactive Day-Wise Itinerary Builder (Phase 14).
// Supports BOTH HTML5 drag-and-drop AND full keyboard controls (Move Up/Down, Move to Day).
// Rule-based city-grouping suggestion explicitly labeled as a suggestion (not AI).

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { buildOpenStreetMapUrl } from '../../domain/destinationMapData.js';
import {
  getItineraryMapPoints,
  getUnassignedAttractionIds,
} from '../../domain/itineraryBuilder.js';

export default function StepItinerary({
  draft,
  attractionsById,
  statesById,
  warnings = [],
  onSuggestSchedule,
  onAddDay,
  onRemoveDay,
  onReorderDay,
  onAssignAttraction,
  onUnassignAttraction,
  onReorderAttraction,
  onMoveAttraction,
  onUpdateDayNote,
}) {
  const [dragState, setDragState] = useState(null); // { attractionId, sourceDayId }
  const [dropDayId, setDropDayId] = useState(null);
  const [confirmRemoveDay, setConfirmRemoveDay] = useState(null);

  const unassignedIds = getUnassignedAttractionIds(draft);
  const mapPoints = getItineraryMapPoints(draft, statesById);

  const handleDropOnDay = (targetDayId) => {
    setDropDayId(null);
    if (!dragState) return;
    onMoveAttraction(dragState.attractionId, targetDayId, null);
    setDragState(null);
  };

  const requestRemoveDay = (day) => {
    if (day.attractionIds.length > 0) {
      setConfirmRemoveDay(day);
    } else {
      onRemoveDay(day.id, { keepAttractions: true });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Honest Rule-Based Suggestion Control */}
      <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="type-eyebrow text-[#983E25] mb-1">Step 3 of 5</p>
          <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Organize Day-by-Day
          </h2>
          <p className="text-xs sm:text-sm text-[#455A52] mt-1">
            Drag cards or use the Up / Down / Move controls to arrange your stops.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {draft.selectedAttractionIds.length > 0 && (
            <Button
              variant="gold"
              size="sm"
              leftIcon={<Sparkles className="w-3.5 h-3.5" />}
              onClick={onSuggestSchedule}
            >
              Suggest City Grouping
            </Button>
          )}
          <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={onAddDay}>
            Add Day
          </Button>
        </div>
      </div>

      {/* Planning Warnings (estimates & suggestions only) */}
      {warnings.length > 0 && (
        <div role="status" className="rounded-2xl bg-[#FBF3E2] border border-[#E8CFA0] p-4 space-y-1.5 text-xs text-[#7A5212]">
          <p className="font-bold inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            Planning Suggestions (estimates only)
          </p>
          <ul className="list-disc pl-5 space-y-1">
            {warnings.map((w) => (
              <li key={w.code + w.message}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Unassigned Pool */}
      {unassignedIds.length > 0 && (
        <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#123D36]">
              Unassigned Attractions ({unassignedIds.length})
            </h3>
            <span className="text-[11px] text-[#455A52]">Assign each stop to a day below</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unassignedIds.map((id) => {
              const attr = attractionsById.get(id);
              return (
                <div
                  key={id}
                  draggable
                  onDragStart={() => setDragState({ attractionId: id, sourceDayId: null })}
                  onDragEnd={() => {
                    setDragState(null);
                    setDropDayId(null);
                  }}
                  className="rounded-xl bg-[#FFFDFA] border border-[#C3D4C9] p-3 flex items-center justify-between gap-2.5 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-[#566A62] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#172822] truncate">{attr?.name || id}</span>
                      <span className="block text-[11px] text-[#566A62] truncate">{attr?.cityName || ''}</span>
                    </div>
                  </div>
                  <select
                    aria-label={`Assign ${attr?.name || id} to a day`}
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) onAssignAttraction(id, e.target.value);
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg border border-[#D9D5CC] bg-[#F8F5EF] text-[11px] font-semibold text-[#172822] shrink-0 cursor-pointer"
                  >
                    <option value="">Move to…</option>
                    {draft.days.map((d) => (
                      <option key={d.id} value={d.id}>
                        Day {d.dayNumber}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Safe confirmation bar for removing a populated day */}
      {confirmRemoveDay && (
        <div role="alertdialog" aria-label={`Remove Day ${confirmRemoveDay.dayNumber}`} className="rounded-2xl bg-[#FAEDEC] border border-[#E4BFBC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#A2302B]">
            Day {confirmRemoveDay.dayNumber} has {confirmRemoveDay.attractionIds.length} planned stop{confirmRemoveDay.attractionIds.length === 1 ? '' : 's'}. Move them back to Unassigned?
          </p>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onRemoveDay(confirmRemoveDay.id, { keepAttractions: true });
                setConfirmRemoveDay(null);
              }}
              className="min-h-[34px] px-3.5 rounded-full bg-[#123D36] text-[#F8F5EF] text-xs font-semibold cursor-pointer"
            >
              Move Stops &amp; Remove Day
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemoveDay(null)}
              className="min-h-[34px] px-3.5 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] text-[#172822] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Day Timeline Cards */}
      <div className="space-y-4">
        {draft.days.map((day, dayIdx) => {
          const isDropTarget = dropDayId === day.id;
          return (
            <section
              key={day.id}
              aria-label={`Day ${day.dayNumber}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (dropDayId !== day.id) setDropDayId(day.id);
              }}
              onDragLeave={() => setDropDayId((prev) => (prev === day.id ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnDay(day.id);
              }}
              className={`rounded-2xl border p-5 space-y-4 transition-colors ${
                isDropTarget
                  ? 'bg-[#E6EFE9] border-[#123D36] border-dashed ring-2 ring-[#123D36]/20'
                  : 'bg-[#FFFDFA] border-[#D9D5CC]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4DFD5]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#123D36] text-[#E7BE7B] text-xs font-bold uppercase tracking-[0.08em]">
                    Day {day.dayNumber}
                  </span>
                  {day.date && <span className="text-xs font-semibold text-[#566A62]">{day.date}</span>}
                  {day.cityName && <span className="text-xs font-semibold text-[#983E25] truncate">· {day.cityName}</span>}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={dayIdx === 0}
                    aria-label={`Move Day ${day.dayNumber} up`}
                    onClick={() => onReorderDay(dayIdx, dayIdx - 1)}
                    className="w-8 h-8 rounded-full border border-[#D9D5CC] flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={dayIdx === draft.days.length - 1}
                    aria-label={`Move Day ${day.dayNumber} down`}
                    onClick={() => onReorderDay(dayIdx, dayIdx + 1)}
                    className="w-8 h-8 rounded-full border border-[#D9D5CC] flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  {draft.days.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove Day ${day.dayNumber}`}
                      onClick={() => requestRemoveDay(day)}
                      className="w-8 h-8 rounded-full border border-[#E4BFBC] bg-[#FAEDEC] flex items-center justify-center text-[#A2302B] hover:bg-[#F5D6D4] cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {day.attractionIds.length === 0 ? (
                <p className="text-xs text-[#566A62] italic py-2">
                  No stops assigned yet — drag an attraction here or select &ldquo;Day {day.dayNumber}&rdquo; from Unassigned.
                </p>
              ) : (
                <ol className="space-y-2.5">
                  {day.attractionIds.map((id, idx) => {
                    const attr = attractionsById.get(id);
                    return (
                      <li
                        key={id}
                        draggable
                        onDragStart={() => setDragState({ attractionId: id, sourceDayId: day.id })}
                        onDragEnd={() => {
                          setDragState(null);
                          setDropDayId(null);
                        }}
                        className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <GripVertical className="w-4 h-4 text-[#566A62] shrink-0" aria-hidden="true" />
                          <span className="w-5 h-5 rounded-full bg-[#123D36] text-[#F8F5EF] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-xs sm:text-sm font-bold text-[#172822] truncate">{attr?.name || id}</span>
                            <span className="block text-[11px] text-[#566A62] truncate">
                              {attr?.cityName}{attr?.canonicalCategory ? ` · ${attr.canonicalCategory}` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            aria-label={`Move ${attr?.name || id} up`}
                            onClick={() => onReorderAttraction(day.id, idx, idx - 1)}
                            className="w-7 h-7 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === day.attractionIds.length - 1}
                            aria-label={`Move ${attr?.name || id} down`}
                            onClick={() => onReorderAttraction(day.id, idx, idx + 1)}
                            className="w-7 h-7 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <select
                            aria-label={`Move ${attr?.name || id} to day`}
                            value={day.id}
                            onChange={(e) => {
                              if (e.target.value === '__unassign__') onUnassignAttraction(id);
                              else onMoveAttraction(id, e.target.value, null);
                            }}
                            className="min-h-[30px] px-2 rounded-lg border border-[#D9D5CC] bg-[#FFFDFA] text-[11px] font-semibold text-[#172822] cursor-pointer"
                          >
                            {draft.days.map((d) => (
                              <option key={d.id} value={d.id}>
                                Day {d.dayNumber}
                              </option>
                            ))}
                            <option value="__unassign__">Unassigned</option>
                          </select>
                          <button
                            type="button"
                            aria-label={`Unassign ${attr?.name || id} from Day ${day.dayNumber}`}
                            onClick={() => onUnassignAttraction(id)}
                            className="w-7 h-7 rounded-full bg-[#FAEDEC] text-[#A2302B] flex items-center justify-center hover:bg-[#F5D6D4] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div>
                <label htmlFor={`note-${day.id}`} className="sr-only">
                  Notes for Day {day.dayNumber}
                </label>
                <input
                  id={`note-${day.id}`}
                  type="text"
                  maxLength={500}
                  value={day.notes}
                  onChange={(e) => onUpdateDayNote(day.id, e.target.value)}
                  placeholder="Optional personal note (e.g., sunrise visit, afternoon rest)…"
                  className="w-full min-h-[38px] px-3.5 rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] text-xs text-[#172822] placeholder-[#566A62] focus:outline-none focus:border-[#123D36]"
                />
              </div>
            </section>
          );
        })}
      </div>

      {/* Verified Approximate Hub Coordinates (No fake road routing!) */}
      {mapPoints.length > 0 && (
        <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#123D36] inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#983E25]" aria-hidden="true" />
              Verified Region Reference Points
            </h3>
            <p className="text-xs text-[#455A52] mt-1">
              Approximate regional hubs only — live road routes and driving times are not calculated automatically here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mapPoints.map((pt) => {
              const osm = buildOpenStreetMapUrl(pt.lat, pt.lng, 8);
              return (
                <a
                  key={pt.id}
                  href={osm}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDFA] border border-[#C3D4C9] text-xs font-semibold text-[#172822] hover:border-[#123D36]"
                >
                  <span>{pt.name}</span>
                  <span className="text-[10px] font-mono text-[#566A62]">
                    {pt.lat.toFixed(2)}°N, {pt.lng.toFixed(2)}°E
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
