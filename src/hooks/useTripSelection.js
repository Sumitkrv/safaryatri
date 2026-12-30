// Shared attraction selection hook keyed by canonical attraction IDs.
// Prevents collisions between same-named attractions (e.g., City Palace in Jaipur vs Udaipur).
// Persists ONLY non-PII attraction IDs in sessionStorage when persist=true.

import { useState, useCallback, useEffect } from 'react';
import { travelCatalog } from '../data/travelCatalog.js';
import { makeAttractionId, slugify } from '../domain/travelSchema.js';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  removeStorage,
  isArrayOfStrings,
} from '../services/storageService.js';

function loadPersistedSelection() {
  const savedIds = readStorage(STORAGE_KEYS.TRIP_SELECTION, [], {
    kind: 'session',
    validate: isArrayOfStrings,
  });
  return savedIds
    .map((id) => travelCatalog.attractionsById.get(id))
    .filter(Boolean)
    .map((attr) => ({
      id: attr.id,
      name: attr.name,
      city: attr.cityName,
      cityId: attr.cityId,
      state: attr.stateName,
      stateId: attr.stateId,
    }));
}

export function buildSelectedAttraction({ name, city, state }) {
  const stateSlug = slugify(state);
  const citySlug = slugify(city);
  const placeSlug = slugify(name);
  const id = makeAttractionId(stateSlug, citySlug, placeSlug);
  const canonical = travelCatalog.attractionsById.get(id);
  return {
    id,
    name: canonical?.name || name,
    city: canonical?.cityName || city,
    cityId: canonical?.cityId || `city:${citySlug}`,
    state: canonical?.stateName || state,
    stateId: canonical?.stateId || `state:${stateSlug}`,
  };
}

export default function useTripSelection({ persist = false, scopeCityId = null } = {}) {
  const [selectedPlaces, setSelectedPlaces] = useState(() =>
    persist ? loadPersistedSelection() : []
  );

  // Reset single-city selections when navigating to a different city (prevents leak).
  useEffect(() => {
    if (!persist && scopeCityId !== null) {
      setSelectedPlaces([]);
    }
  }, [persist, scopeCityId]);

  useEffect(() => {
    if (!persist) return;
    if (selectedPlaces.length === 0) {
      removeStorage(STORAGE_KEYS.TRIP_SELECTION, { kind: 'session' });
    } else {
      writeStorage(
        STORAGE_KEYS.TRIP_SELECTION,
        selectedPlaces.map((p) => p.id),
        { kind: 'session' }
      );
    }
  }, [persist, selectedPlaces]);

  const togglePlace = useCallback((place, cityName, stateName) => {
    const entry = buildSelectedAttraction({ name: place.name, city: cityName, state: stateName });
    setSelectedPlaces((prev) =>
      prev.some((p) => p.id === entry.id)
        ? prev.filter((p) => p.id !== entry.id)
        : [...prev, entry]
    );
  }, []);

  const removePlace = useCallback((target) => {
    const targetId = typeof target === 'string' ? target : target?.id;
    if (!targetId) return;
    setSelectedPlaces((prev) => prev.filter((p) => p.id !== targetId));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedPlaces([]);
  }, []);

  const isSelected = useCallback((placeName, cityName, stateName) => {
    const id = makeAttractionId(slugify(stateName), slugify(cityName), slugify(placeName));
    return selectedPlaces.some((p) => p.id === id);
  }, [selectedPlaces]);

  return {
    selectedPlaces,
    togglePlace,
    removePlace,
    clearSelection,
    isSelected,
  };
}
