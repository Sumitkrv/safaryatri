// Synchronized Schematic Map View with verified WGS84 coordinates (Phase 10).
// Supports Zoom In/Out, Fit to Results, Reset View, card<->pin highlight sync,
// OpenStreetMap link-out, missing-coordinate safety, and empty/grid fallback.

import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Sun,
  MapPin,
  Heart,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { Badge } from '../ui/Card.jsx';
import { Button, ButtonLink } from '../ui/Button.jsx';
import {
  TAG_PIN_COLORS,
  getDestinationExploreHref,
  getDestinationExploreLabel,
  getDestinationInquiryHref,
} from './destinationHelpers.js';
import {
  INDIA_GEO_BOUNDS,
  getMapMarkers,
  computeFitViewBox,
  computeZoomViewBox,
  clampZoom,
} from '../../domain/destinationMapData.js';

const FULL_BOX = { x: 0, y: 0, w: INDIA_GEO_BOUNDS.width, h: INDIA_GEO_BOUNDS.height };

const INDIA_OUTLINE_PATH =
  'M245,30 L255,25 L270,30 L280,20 L295,28 L305,22 L315,35 L325,30 L340,42 L355,38 L365,48 L375,45 L385,55 L395,50 L400,60 L410,55 L420,65 L415,75 L405,80 L395,78 L385,85 L380,95 L370,90 L360,100 L365,110 L375,115 L385,108 L395,112 L410,105 L420,110 L430,118 L420,130 L410,125 L400,132 L390,128 L380,138 L370,135 L360,145 L365,155 L375,160 L385,155 L395,162 L405,158 L415,165 L420,175 L410,180 L400,178 L390,185 L380,180 L370,190 L375,200 L385,205 L395,200 L405,208 L410,218 L400,225 L390,222 L380,228 L370,225 L360,235 L355,245 L360,255 L370,260 L378,268 L372,278 L365,285 L358,292 L350,298 L345,310 L340,322 L335,335 L328,345 L320,355 L315,365 L310,378 L305,390 L298,400 L290,410 L285,420 L278,430 L272,442 L265,455 L260,468 L255,480 L252,490 L248,500 L245,510 L240,522 L238,535 L235,548 L232,560 L230,572 L228,582 L225,592 L222,600 L220,610 L218,618 L220,628 L225,635 L230,640 L228,648 L222,652 L215,648 L210,640 L205,632 L200,625 L195,618 L190,608 L186,598 L182,585 L180,575 L178,565 L175,555 L172,542 L170,530 L168,518 L165,505 L162,495 L160,485 L158,472 L160,462 L165,452 L168,440 L172,428 L175,418 L178,408 L180,398 L182,388 L180,375 L175,365 L170,355 L165,345 L160,338 L155,328 L150,318 L145,310 L140,302 L135,295 L130,285 L125,278 L120,270 L118,260 L120,248 L125,238 L130,228 L135,218 L140,210 L148,198 L155,188 L160,180 L168,172 L175,165 L180,155 L185,145 L188,135 L192,125 L195,115 L198,105 L200,95 L205,85 L210,78 L215,68 L218,58 L222,48 L228,40 L235,35 L245,30 Z';

export default function DestinationMapView({
  destinations,
  allDestinations,
  selectedMarker,
  onSelectMarker,
  highlightedId,
  onHighlight,
  wishlist,
  onToggleSave,
  onReturnToGrid,
}) {
  const [baseBox, setBaseBox] = useState(FULL_BOX);
  const [zoom, setZoom] = useState(1);

  const { markers, missingCoordsCount } = useMemo(
    () => getMapMarkers(destinations),
    [destinations]
  );

  const activeMarker = useMemo(() => {
    if (!selectedMarker) return null;
    return (
      markers.find((m) => m.dest.id === selectedMarker) ||
      getMapMarkers(allDestinations.filter((d) => d.id === selectedMarker)).markers[0] ||
      null
    );
  }, [selectedMarker, markers, allDestinations]);

  const viewBox = useMemo(() => computeZoomViewBox(baseBox, zoom), [baseBox, zoom]);

  const handleFitResults = () => {
    setBaseBox(computeFitViewBox(markers));
    setZoom(1);
  };

  const handleResetView = () => {
    setBaseBox(FULL_BOX);
    setZoom(1);
  };

  return (
    <div className="rounded-2xl border border-[#D9D5CC] bg-[#FFFDFA] shadow-[0_12px_32px_-12px_rgba(11,39,34,0.14)] overflow-hidden">
      {/* Header & Honest Disclosure */}
      <div className="px-5 py-4 border-b border-[#E4DFD5] bg-[#F8F5EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Schematic Regional Map
          </h3>
          <p className="text-xs text-[#566A62]">
            Pins plotted from real WGS84 coordinates (outline illustrative, not for navigation).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(TAG_PIN_COLORS).map(([label, color]) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFDFA] border border-[#E4DFD5] text-[11px] font-semibold text-[#455A52]"
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </div>

      {missingCoordsCount > 0 && (
        <div className="px-5 py-2.5 bg-[#FBF3E2] border-b border-[#E8CFA0] text-xs font-medium text-[#7A5212] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {missingCoordsCount} matching destination{missingCoordsCount === 1 ? ' lacks' : 's lack'} verified map coordinates. View them in the list panel or switch to Grid.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* SVG Map Stage */}
        <div className="lg:col-span-7 xl:col-span-8 bg-[#E6EFE9]/60 relative flex items-center justify-center p-4 sm:p-6 min-h-[380px] sm:min-h-[520px] overflow-hidden">
          {/* Interactive Map Controls */}
          <div
            role="group"
            aria-label="Map zoom controls"
            className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1.5"
          >
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= 3.5}
              onClick={() => setZoom((z) => clampZoom(z + 0.5))}
              className="w-9 h-9 rounded-lg bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-40"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => setZoom((z) => clampZoom(z - 0.5))}
              className="w-9 h-9 rounded-lg bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-40"
            >
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Fit map to matching destinations"
              disabled={markers.length === 0}
              onClick={handleFitResults}
              title="Fit to results"
              className="w-9 h-9 rounded-lg bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-40"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Reset map view"
              onClick={handleResetView}
              title="Reset view"
              className="w-9 h-9 rounded-lg bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <svg
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
            role="img"
            aria-label={`Schematic map of India showing ${markers.length} filtered destination markers`}
            className="w-full h-full max-h-[600px] transition-[all] duration-300"
          >
            <path
              d={INDIA_OUTLINE_PATH}
              fill="#D6E4DB"
              fillOpacity="0.65"
              stroke="#123D36"
              strokeWidth="1.75"
              strokeOpacity="0.45"
              strokeLinejoin="round"
            />
            <ellipse cx="252" cy="665" rx="14" ry="18" fill="#D6E4DB" fillOpacity="0.45" stroke="#123D36" strokeWidth="0.9" strokeOpacity="0.3" />

            {/* Clean region labels clear of plotted WGS84 pins */}
            <text x="155" y="138" textAnchor="middle" fill="#455A52" fontSize="10" fontWeight="700" opacity="0.5" letterSpacing="3">NORTH</text>
            <text x="128" y="340" textAnchor="middle" fill="#455A52" fontSize="10" fontWeight="700" opacity="0.5" letterSpacing="3">WEST</text>
            <text x="275" y="545" textAnchor="middle" fill="#455A52" fontSize="10" fontWeight="700" opacity="0.5" letterSpacing="3">SOUTH</text>
            <text x="380" y="365" textAnchor="middle" fill="#455A52" fontSize="10" fontWeight="700" opacity="0.5" letterSpacing="3">EAST</text>

            {markers.map((marker) => {
              const { dest, x: cx, y: cy } = marker;
              const color = TAG_PIN_COLORS[dest.tag] || '#123D36';
              const isSelected = selectedMarker === dest.id;
              const isHighlighted = highlightedId === dest.id;
              const alignLeft = cx > 320 || dest.name === 'Varanasi' || dest.name === 'Darjeeling';

              return (
                <g
                  key={dest.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${dest.name} (${marker.lat.toFixed(2)}°N, ${marker.lng.toFixed(2)}°E)`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectMarker(isSelected ? null : dest.id)}
                  onMouseEnter={() => onHighlight?.(dest.id)}
                  onMouseLeave={() => onHighlight?.(null)}
                  onFocus={() => onHighlight?.(dest.id)}
                  onBlur={() => onHighlight?.(null)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    onSelectMarker(isSelected ? null : dest.id);
                  }}
                  className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[#B64E32]"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 17 : isHighlighted ? 14 : 9}
                    fill={isSelected ? '#B64E32' : color}
                    fillOpacity={isSelected ? 0.24 : isHighlighted ? 0.2 : 0.1}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 9.5 : isHighlighted ? 8 : 6.5}
                    fill="#FFFDFA"
                    stroke={isSelected || isHighlighted ? '#B64E32' : color}
                    strokeWidth={isSelected || isHighlighted ? 3 : 2}
                  />
                  <circle cx={cx} cy={cy} r={isSelected ? 4.2 : 3.2} fill={isSelected ? '#B64E32' : color} />
                  <text
                    x={alignLeft ? cx - 12 : cx + 12}
                    y={cy + 4}
                    textAnchor={alignLeft ? 'end' : 'start'}
                    fill={isSelected || isHighlighted ? '#0B2722' : '#172822'}
                    fontSize={isSelected || isHighlighted ? '12.5' : '10.5'}
                    fontWeight="700"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {dest.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Synchronized Side Preview / List */}
        <div className="lg:col-span-5 xl:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E4DFD5] bg-[#FFFDFA] p-5 max-h-[620px] overflow-y-auto">
          {activeMarker ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectMarker(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D36] hover:text-[#983E25] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  All ({destinations.length})
                </button>
                <button
                  type="button"
                  onClick={(e) => onToggleSave(activeMarker.dest.id, e)}
                  aria-label={`${wishlist.includes(activeMarker.dest.id) ? 'Remove' : 'Save'} ${activeMarker.dest.name}`}
                  aria-pressed={wishlist.includes(activeMarker.dest.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer ${
                    wishlist.includes(activeMarker.dest.id)
                      ? 'bg-[#B64E32] border-[#B64E32] text-white'
                      : 'bg-[#F8F5EF] border-[#D9D5CC] text-[#172822] hover:border-[#123D36]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${wishlist.includes(activeMarker.dest.id) ? 'fill-current' : ''}`} aria-hidden="true" />
                  {wishlist.includes(activeMarker.dest.id) ? 'Saved' : 'Save'}
                </button>
              </div>

              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#123D36]">
                <SafeImage src={activeMarker.dest.image} alt={activeMarker.dest.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/25 to-transparent" aria-hidden="true" />
                <div className="absolute top-3 left-3">
                  <Badge variant="gold">{activeMarker.dest.tag}</Badge>
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-[#F8F5EF]">
                  <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#E7BE7B] flex items-center gap-1">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    {activeMarker.dest.country}
                  </p>
                  <h4 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                    {activeMarker.dest.name}
                  </h4>
                </div>
              </div>

              <p className="text-sm text-[#455A52] leading-relaxed">{activeMarker.dest.desc}</p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3">
                  <span className="text-[#566A62] flex items-center gap-1.5 font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
                    Duration
                  </span>
                  <span className="block font-bold text-[#172822] text-sm mt-1">
                    {activeMarker.dest.durationDays} Nights
                  </span>
                </div>
                <div className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3">
                  <span className="text-[#566A62] flex items-center gap-1.5 font-semibold">
                    <Sun className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
                    Best Season
                  </span>
                  <span className="block font-bold text-[#172822] text-sm mt-1">
                    {activeMarker.dest.bestSeason}
                  </span>
                </div>
              </div>

              {activeMarker.osmUrl && (
                <a
                  href={activeMarker.osmUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123D36] hover:text-[#983E25] underline underline-offset-2"
                >
                  Open exact location in OpenStreetMap ({activeMarker.lat.toFixed(2)}°N, {activeMarker.lng.toFixed(2)}°E)
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}

              <div className="flex flex-wrap gap-2.5 pt-2">
                <ButtonLink
                  to={getDestinationExploreHref(activeMarker.dest)}
                  variant="secondary"
                  size="sm"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  {getDestinationExploreLabel(activeMarker.dest)}
                </ButtonLink>
                <ButtonLink
                  to={getDestinationInquiryHref(activeMarker.dest)}
                  variant="primary"
                  size="sm"
                >
                  Enquire
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E4DFD5]">
                <h4 className="font-bold text-sm text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Destinations on Map
                </h4>
                <span className="text-xs font-semibold text-[#123D36] bg-[#E6EFE9] px-2.5 py-0.5 rounded-full">
                  {destinations.length} shown
                </span>
              </div>

              {destinations.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-[#566A62]">No destinations match your current filters.</p>
                  {onReturnToGrid && (
                    <Button variant="outline" size="sm" onClick={onReturnToGrid}>
                      Return to Grid View
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {destinations.map((dest) => {
                    const color = TAG_PIN_COLORS[dest.tag] || '#123D36';
                    const isHighlighted = highlightedId === dest.id;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => onSelectMarker(dest.id)}
                        onMouseEnter={() => onHighlight?.(dest.id)}
                        onMouseLeave={() => onHighlight?.(null)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-colors text-left cursor-pointer ${
                          isHighlighted
                            ? 'border-[#B64E32] bg-[#F6EAE4]/50'
                            : 'border-[#E4DFD5] bg-[#FFFDFA] hover:border-[#123D36] hover:bg-[#F8F5EF]'
                        }`}
                      >
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#123D36]">
                          <SafeImage src={dest.image} alt="" className="w-full h-full object-cover" />
                          <span
                            className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-[#172822] truncate">{dest.name}</p>
                          <p className="text-xs text-[#566A62] truncate">
                            {dest.country} · {dest.durationDays} Nights
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#983E25] shrink-0">{dest.tag}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
