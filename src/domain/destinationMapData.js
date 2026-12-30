// Verified WGS84 geographic coordinates & pure map helpers for /destinations (Phase 10).
// Coordinates correspond to real Indian cities/territories (standard geographic centers).
// The SVG boundary remains explicitly labeled as an illustrative schematic (not for navigation).

// Approximate India bounding box used for equirectangular projection onto SVG viewBox 0 0 600 720.
export const INDIA_GEO_BOUNDS = Object.freeze({
  minLat: 6.5,
  maxLat: 36.8,
  minLng: 67.5,
  maxLng: 97.5,
  width: 600,
  height: 720,
  padX: 36,
  padY: 36,
});

// Real WGS84 coordinates (decimal degrees) for the 12 featured destinations.
export const DESTINATION_COORDS = Object.freeze({
  1: { lat: 32.2432, lng: 77.1892, place: 'Manali, Himachal Pradesh' },
  2: { lat: 15.2993, lng: 74.124, place: 'Panaji region, Goa' },
  3: { lat: 26.9124, lng: 75.7873, place: 'Jaipur, Rajasthan' },
  4: { lat: 30.0869, lng: 78.2676, place: 'Rishikesh, Uttarakhand' },
  5: { lat: 9.9312, lng: 76.2673, place: 'Kochi / Backwaters region, Kerala' },
  6: { lat: 34.1526, lng: 77.5771, place: 'Leh, Ladakh' },
  7: { lat: 25.3176, lng: 82.9739, place: 'Varanasi, Uttar Pradesh' },
  8: { lat: 31.1048, lng: 77.1734, place: 'Shimla, Himachal Pradesh' },
  9: { lat: 24.5854, lng: 73.7125, place: 'Udaipur, Rajasthan' },
  10: { lat: 27.1767, lng: 78.0081, place: 'Agra, Uttar Pradesh' },
  11: { lat: 27.041, lng: 88.2663, place: 'Darjeeling, West Bengal' },
  12: { lat: 11.6234, lng: 92.7265, place: 'Port Blair region, Andaman & Nicobar' },
});

export function isValidLatLng(coord) {
  return (
    Boolean(coord) &&
    typeof coord.lat === 'number' &&
    typeof coord.lng === 'number' &&
    Number.isFinite(coord.lat) &&
    Number.isFinite(coord.lng) &&
    coord.lat >= -90 &&
    coord.lat <= 90 &&
    coord.lng >= -180 &&
    coord.lng <= 180
  );
}

/**
 * Projects a verified WGS84 coordinate onto the 600×720 schematic SVG canvas.
 */
export function latLngToSvg(lat, lng, bounds = INDIA_GEO_BOUNDS) {
  const usableW = bounds.width - bounds.padX * 2;
  const usableH = bounds.height - bounds.padY * 2;
  const x = bounds.padX + ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * usableW;
  const y = bounds.padY + ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * usableH;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

export function buildOpenStreetMapUrl(lat, lng, zoom = 10) {
  if (!isValidLatLng({ lat, lng })) return null;
  return `https://www.openstreetmap.org/?mlat=${lat.toFixed(4)}&mlon=${lng.toFixed(4)}#map=${zoom}/${lat.toFixed(4)}/${lng.toFixed(4)}`;
}

/**
 * Derives synchronized map markers from the exact filtered destination list.
 * Never crashes on missing or invalid coordinates; reports missingCoordsCount cleanly.
 */
export function getMapMarkers(destinations, coordsMap = DESTINATION_COORDS) {
  const markers = [];
  let missingCoordsCount = 0;

  for (const dest of destinations) {
    const geo = coordsMap[dest.id] || (isValidLatLng(dest.geo) ? dest.geo : null);
    if (!isValidLatLng(geo)) {
      missingCoordsCount++;
      continue;
    }
    const point = latLngToSvg(geo.lat, geo.lng);
    markers.push({
      dest,
      lat: geo.lat,
      lng: geo.lng,
      place: geo.place || dest.name,
      x: point.x,
      y: point.y,
      osmUrl: buildOpenStreetMapUrl(geo.lat, geo.lng),
    });
  }

  return { markers, missingCoordsCount };
}

/**
 * Computes an SVG viewBox centered tightly around a set of markers (used for Fit to Results).
 */
export function computeFitViewBox(markers, { padding = 68, minSpan = 190 } = {}) {
  if (!markers || markers.length === 0) {
    return { x: 0, y: 0, w: INDIA_GEO_BOUNDS.width, h: INDIA_GEO_BOUNDS.height };
  }
  const xs = markers.map((m) => m.x);
  const ys = markers.map((m) => m.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const spanW = Math.max(maxX - minX + padding * 2, minSpan);
  const spanH = Math.max(maxY - minY + padding * 2, minSpan);

  // Preserve 600:720 aspect ratio
  const aspect = INDIA_GEO_BOUNDS.width / INDIA_GEO_BOUNDS.height;
  let w = spanW;
  let h = spanW / aspect;
  if (h < spanH) {
    h = spanH;
    w = spanH * aspect;
  }

  w = Math.min(w, INDIA_GEO_BOUNDS.width);
  h = Math.min(h, INDIA_GEO_BOUNDS.height);

  const x = Math.max(0, Math.min(INDIA_GEO_BOUNDS.width - w, cx - w / 2));
  const y = Math.max(0, Math.min(INDIA_GEO_BOUNDS.height - h, cy - h / 2));

  return {
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    h: Math.round(h),
  };
}

export function clampZoom(zoom) {
  return Math.max(1, Math.min(3.5, Math.round(zoom * 100) / 100));
}

export function computeZoomViewBox(baseBox, zoom, pan = { x: 0, y: 0 }) {
  const z = clampZoom(zoom);
  const w = Math.round(baseBox.w / z);
  const h = Math.round(baseBox.h / z);
  const cx = baseBox.x + baseBox.w / 2 + pan.x;
  const cy = baseBox.y + baseBox.h / 2 + pan.y;
  const x = Math.max(0, Math.min(INDIA_GEO_BOUNDS.width - w, cx - w / 2));
  const y = Math.max(0, Math.min(INDIA_GEO_BOUNDS.height - h, cy - h / 2));
  return { x: Math.round(x), y: Math.round(y), w, h };
}
