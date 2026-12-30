// Canonical icon & heritage-harmonized tonal color mapping for attraction categories (Phase 04).
// All badge foreground/background pairs stay muted, warm, and WCAG AA readable.

export const ATTRACTION_TYPE_ICONS = Object.freeze({
  Temple: '🛕',
  Heritage: '🏛️',
  Nature: '🌿',
  Adventure: '🎯',
  Lake: '💧',
  Fort: '🏰',
  Wildlife: '🐅',
  Monastery: '☸️',
  Ghat: '🔱',
  Mountain: '⛰️',
  Trekking: '🥾',
  Village: '🏘️',
  Shopping: '🛍️',
  Viewpoint: '🌄',
  Ashram: '🙏',
  Landmark: '📍',
  Garden: '🌺',
  Museum: '🏛️',
  Gurudwara: '🕉️',
  Shrine: '⭐',
  Mosque: '🕌',
  Market: '🛒',
  Pilgrimage: '🙏',
  Festival: '🎪',
  Culture: '🎭',
  Desert: '🏜️',
  Town: '🏘️',
  Sports: '⛳',
  Entertainment: '🎪',
  Unique: '✨',
  'Temple/Ghat': '🛕',
  'Hill Station': '⛰️',
  Church: '⛪',
  Beach: '🏖️',
  Palace: '👑',
  Waterfall: '💦',
  Cave: '🕳️',
  Island: '🏝️',
});

// Warm earthy heritage palette (zero neon cyan/pink/indigo).
const TONES = {
  terracotta: { bg: '#F6EAE4', text: '#84331D', border: '#E4C2B5' },
  gold: { bg: '#FBF3E2', text: '#7A5212', border: '#E8CFA0' },
  forest: { bg: '#E6EFE9', text: '#123D36', border: '#C3D4C9' },
  sage: { bg: '#E9F0EC', text: '#1D5C43', border: '#BED4C7' },
  water: { bg: '#E7F0F2', text: '#1E4A56', border: '#BDD2D7' },
  sand: { bg: '#F2EDE4', text: '#455A52', border: '#D9D5CC' },
};

export const ATTRACTION_TYPE_COLORS = Object.freeze({
  Temple: TONES.gold,
  Ghat: TONES.gold,
  Ashram: TONES.gold,
  Pilgrimage: TONES.gold,
  Palace: TONES.gold,
  Heritage: TONES.terracotta,
  Fort: TONES.terracotta,
  Adventure: TONES.terracotta,
  Market: TONES.terracotta,
  Shopping: TONES.terracotta,
  Nature: TONES.forest,
  Wildlife: TONES.sage,
  Garden: TONES.sage,
  Village: TONES.sage,
  Monastery: TONES.sand,
  Landmark: TONES.sand,
  Museum: TONES.sand,
  Lake: TONES.water,
  Beach: TONES.water,
  Waterfall: TONES.water,
  Mountain: TONES.water,
  Viewpoint: TONES.water,
  default: TONES.sand,
});

export function getAttractionTypeColor(type) {
  const base = (type || '').split('/')[0];
  return ATTRACTION_TYPE_COLORS[type] || ATTRACTION_TYPE_COLORS[base] || ATTRACTION_TYPE_COLORS.default;
}

export function getAttractionTypeIcon(type) {
  const base = (type || '').split('/')[0];
  return ATTRACTION_TYPE_ICONS[type] || ATTRACTION_TYPE_ICONS[base] || '📍';
}
