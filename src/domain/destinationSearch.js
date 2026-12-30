// Pure, centralized destination & catalog search engine (Phase 10).
// Dependency-free so it executes identically in browser, Vite build, and Node unit tests.
// Supports normalization, aliases, multi-keyword matching, bounded typo tolerance,
// strict relevance ranking, and grouped entity suggestions with zero fake results.

const STOPWORDS = new Set([
  'the', 'in', 'of', 'to', 'for', 'and', 'or', 'a', 'an', 'with', 'at', 'on', 'by',
  'trip', 'trips', 'tour', 'tours', 'package', 'packages', 'india', 'indian', 'visit',
]);

// Verified common Indian travel aliases & synonyms (maps query tokens to canonical terms).
export const VERIFIED_ALIASES = Object.freeze({
  banaras: ['varanasi'],
  kashi: ['varanasi'],
  benares: ['varanasi'],
  bombay: ['mumbai'],
  calcutta: ['kolkata'],
  madras: ['chennai'],
  cochin: ['kochi'],
  trivandrum: ['thiruvananthapuram', 'kovalam'],
  alleppey: ['alappuzha'],
  allahabad: ['prayagraj'],
  bangalore: ['bengaluru'],
  mysore: ['mysuru'],
  udhagamandalam: ['ooty'],
  gurgaon: ['gurugram'],
  sohra: ['cherrapunji'],
  'velha goa': ['old goa'],
  'port blair': ['andaman', 'sri vijaya puram'],
  'sri vijaya puram': ['andaman', 'port blair'],
  'swaraj dweep': ['havelock', 'andaman'],
  'shaheed dweep': ['neil island', 'andaman'],
  pondicherry: ['puducherry'],
  silvassa: ['dadra and nagar haveli and daman and diu'],
  daman: ['dadra and nagar haveli and daman and diu'],
  diu: ['dadra and nagar haveli and daman and diu'],
  kavaratti: ['lakshadweep'],
  'new delhi': ['delhi'],
  'pink city': ['jaipur'],
  'city of lakes': ['udaipur'],
  'blue city': ['jodhpur'],
  'golden city': ['jaisalmer'],
  ladakh: ['leh-ladakh', 'leh'],
  leh: ['leh-ladakh'],
  kashmir: ['jammu & kashmir', 'srinagar'],
  srinagar: ['jammu & kashmir', 'kashmir'],
  havelock: ['andaman', 'swaraj dweep'],
  honeymoon: ['romantic'],
  couple: ['romantic'],
  couples: ['romantic'],
  rafting: ['adventure'],
  trek: ['adventure'],
  trekking: ['adventure'],
  bungee: ['adventure'],
  yoga: ['spiritual'],
  ganga: ['spiritual', 'varanasi', 'rishikesh'],
  aarti: ['spiritual', 'varanasi', 'rishikesh'],
  temple: ['spiritual', 'heritage'],
  temples: ['spiritual', 'heritage'],
  ghat: ['spiritual', 'varanasi'],
  ghats: ['spiritual', 'varanasi'],
  fort: ['heritage', 'jaipur', 'rajasthan'],
  forts: ['heritage', 'rajasthan'],
  palace: ['heritage', 'jaipur', 'udaipur', 'rajasthan'],
  palaces: ['heritage', 'rajasthan'],
  taj: ['agra', 'heritage'],
  beach: ['beach'],
  beaches: ['beach'],
  coastal: ['beach'],
  island: ['beach', 'islands'],
  islands: ['beach', 'islands'],
  hills: ['hill station'],
  hill: ['hill station'],
  mountain: ['adventure', 'hill station'],
  mountains: ['adventure', 'hill station'],
  snow: ['adventure', 'hill station'],
  backwater: ['kerala'],
  backwaters: ['kerala'],
  houseboat: ['kerala'],
});

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s&-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(value) {
  const norm = normalizeText(value);
  if (!norm) return [];
  const rawTokens = norm.split(/\s+/).filter(Boolean);
  const meaningful = rawTokens.filter((t) => !STOPWORDS.has(t));
  return meaningful.length > 0 ? meaningful : rawTokens;
}

// Fast bounded Levenshtein distance for gentle typo tolerance (never used on 1–3 char tokens).
export function levenshtein(a, b, maxDist = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function getFuzzyLimit(token) {
  if (token.length <= 3) return 0;
  if (token.length <= 5) return 1;
  return 2;
}

function tokenMatchesWordList(token, words) {
  const limit = getFuzzyLimit(token);
  if (limit === 0) return false;
  for (const w of words) {
    if (w.length <= 3) continue;
    if (levenshtein(token, w, limit) <= limit) return true;
  }
  return false;
}

function expandToken(token) {
  const list = [token];
  const mapped = VERIFIED_ALIASES[token];
  if (mapped) list.push(...mapped);
  return list;
}

/**
 * Scores a single destination record against a normalized query string + tokens.
 * Returns 0 when the record does not match reliably.
 * Exact/prefix/alias/category hits strongly outweigh weak description matches.
 */
export function scoreDestination(dest, query) {
  const normQ = normalizeText(query);
  if (!normQ) return 1;

  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return 1;

  const name = normalizeText(dest.name);
  const country = normalizeText(dest.country);
  const region = normalizeText(dest.region);
  const tag = normalizeText(dest.tag);
  const tripType = normalizeText(dest.tripType);
  const season = normalizeText(dest.bestSeason);
  const desc = normalizeText(dest.desc);

  const primaryWords = [...new Set(`${name} ${country} ${region} ${tag} ${tripType}`.split(/[\s-]+/).filter(Boolean))];
  const phraseAliases = VERIFIED_ALIASES[normQ] || [];

  let totalScore = 0;
  let matchedCount = 0;

  // Phrase-level boosts
  if (name === normQ) totalScore += 140;
  else if (name.startsWith(normQ)) totalScore += 85;
  else if (name.includes(normQ)) totalScore += 55;

  for (const target of phraseAliases) {
    if (name === target || name.includes(target) || country.includes(target) || tag === target) {
      totalScore += 95;
      matchedCount = tokens.length;
    }
  }

  // Per-token scoring — all meaningful tokens must match for multi-word queries
  let perTokenMatched = 0;
  for (const token of tokens) {
    const candidates = expandToken(token);
    let bestTokenScore = 0;

    for (const c of candidates) {
      const isAlias = c !== token;
      const penalty = isAlias ? 0.85 : 1;

      if (name === c) bestTokenScore = Math.max(bestTokenScore, 120 * penalty);
      else if (name.startsWith(c)) bestTokenScore = Math.max(bestTokenScore, 70 * penalty);
      else if (name.includes(c)) bestTokenScore = Math.max(bestTokenScore, 45 * penalty);
      else if (country === c || country.includes(c)) bestTokenScore = Math.max(bestTokenScore, 50 * penalty);
      else if (tag === c || tag.includes(c)) bestTokenScore = Math.max(bestTokenScore, 42 * penalty);
      else if (region.includes(c)) bestTokenScore = Math.max(bestTokenScore, 34 * penalty);
      else if (tripType.includes(c)) bestTokenScore = Math.max(bestTokenScore, 28 * penalty);
      else if (season.includes(c)) bestTokenScore = Math.max(bestTokenScore, 22 * penalty);
      else if (c.length >= 4 && desc.includes(c)) bestTokenScore = Math.max(bestTokenScore, 8 * penalty);
    }

    if (bestTokenScore === 0 && tokenMatchesWordList(token, primaryWords)) {
      bestTokenScore = 18;
    }

    if (bestTokenScore > 0) {
      perTokenMatched++;
      totalScore += bestTokenScore;
    }
  }

  const effectiveMatched = Math.max(matchedCount, perTokenMatched);
  if (effectiveMatched < tokens.length) return 0;

  return Math.round(totalScore);
}

/**
 * Filter & sort destinations by query relevance when a search query is present.
 * Returns { results, scores }.
 */
export function searchDestinations(destinations, query) {
  const normQ = normalizeText(query);
  if (!normQ) {
    return { results: destinations, scores: new Map() };
  }

  const scores = new Map();
  const matched = [];
  for (const dest of destinations) {
    const score = scoreDestination(dest, normQ);
    if (score > 0) {
      scores.set(dest.id, score);
      matched.push(dest);
    }
  }
  return { results: matched, scores };
}

/**
 * Builds grouped live suggestions strictly from real catalog records.
 * Contains no placeholder or fabricated items.
 */
export function buildSearchSuggestions(
  query,
  { destinations = [], states = [], cities = [], attractions = [] } = {},
  { limitPerGroup = 4 } = {}
) {
  const normQ = normalizeText(query);
  if (!normQ) {
    return { destinations: [], states: [], cities: [], attractions: [], categories: [], total: 0 };
  }

  // 1. Destinations
  const destHits = destinations
    .map((d) => ({ dest: d, score: scoreDestination(d, normQ) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.dest.name.localeCompare(b.dest.name))
    .slice(0, limitPerGroup)
    .map(({ dest }) => ({
      id: `sugg-dest-${dest.id}`,
      type: 'destination',
      label: dest.name,
      meta: `${dest.country} · ${dest.tag}`,
      dest,
    }));

  // 2. Travel categories (derived from actual destination tags)
  const tagCounts = new Map();
  for (const d of destinations) {
    if (d.tag) tagCounts.set(d.tag, (tagCounts.get(d.tag) || 0) + 1);
  }
  const catHits = [];
  const expandedFirst = tokenizeQuery(normQ).flatMap(expandToken);
  for (const [tag, count] of tagCounts.entries()) {
    const nt = normalizeText(tag);
    const direct = nt.includes(normQ) || normQ.includes(nt);
    const aliased = expandedFirst.some((c) => nt === c || nt.includes(c));
    if (direct || aliased) {
      catHits.push({
        id: `sugg-cat-${nt}`,
        type: 'category',
        label: tag,
        meta: `Travel category · ${count} destination${count === 1 ? '' : 's'}`,
        value: tag,
      });
    }
  }

  // 3. States & UT entry
  const stateHits = states
    .filter((s) => {
      const sn = normalizeText(s.name);
      if (sn.includes(normQ)) return true;
      const aliased = VERIFIED_ALIASES[normQ] || [];
      return aliased.some((a) => sn.includes(a));
    })
    .slice(0, limitPerGroup)
    .map((s) => ({
      id: `sugg-state-${s.id || s.slug}`,
      type: 'state',
      label: s.name,
      meta: `${s.administrativeType || 'State'} · ${s.region || 'India'}`,
      stateName: s.name,
      slug: s.slug,
    }));

  // 4. Cities
  const cityHits = cities
    .filter((c) => {
      const cn = normalizeText(c.name);
      if (cn.includes(normQ)) return true;
      const words = cn.split(/[\s()-]+/).filter(Boolean);
      return tokenMatchesWordList(normQ, words);
    })
    .slice(0, limitPerGroup)
    .map((c) => ({
      id: `sugg-city-${c.id || c.slug}`,
      type: 'city',
      label: c.name,
      meta: `${c.stateName || ''} · City`.replace(/^\s*·\s*/, ''),
      slug: c.slug,
      stateName: c.stateName,
    }));

  // 5. Attractions (only when query >= 3 chars to avoid noise)
  const attrHits =
    normQ.length >= 3
      ? attractions
          .filter((a) => normalizeText(a.name).includes(normQ))
          .slice(0, limitPerGroup)
          .map((a) => ({
            id: `sugg-attr-${a.id}`,
            type: 'attraction',
            label: a.name,
            meta: `${a.cityName}, ${a.stateName} · Attraction`,
            citySlug: a.citySlug,
            stateName: a.stateName,
          }))
      : [];

  const categories = catHits.slice(0, limitPerGroup);
  const total = destHits.length + stateHits.length + cityHits.length + attrHits.length + categories.length;

  return {
    destinations: destHits,
    states: stateHits,
    cities: cityHits,
    attractions: attrHits,
    categories,
    total,
  };
}
