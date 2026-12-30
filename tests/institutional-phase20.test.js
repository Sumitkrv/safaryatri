import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROUTES } from '../src/config/routes.js';
import { ALL_FAQS, FAQ_CATEGORIES, HOME_FAQ_IDS, CONTACT_FAQ_IDS, filterFaqs, getFaqsByIds } from '../src/data/faqs.js';
import { LEGAL_NAV_ITEMS, LEGAL_POLICIES, getLegalPolicy } from '../src/data/legalPolicies.js';
import { STORAGE_KEYS } from '../src/services/storageService.js';
import { getFooterSections, getNavActiveId, PRIMARY_NAV } from '../src/config/navigation.js';

test('centralized FAQ dataset covers categories, search, slices, and zero invented guarantees', () => {
  assert.ok(ALL_FAQS.length >= 20, `Expected comprehensive FAQ set, got ${ALL_FAQS.length}`);
  assert.equal(new Set(ALL_FAQS.map((f) => f.id)).size, ALL_FAQS.length, 'Duplicate FAQ IDs detected');
  assert.equal(getFaqsByIds(HOME_FAQ_IDS).length, 6);
  assert.equal(getFaqsByIds(CONTACT_FAQ_IDS).length, 4);

  const validCats = new Set(FAQ_CATEGORIES.map((c) => c.id));
  for (const item of ALL_FAQS) {
    assert.ok(validCats.has(item.category), `Unknown category ${item.category} on ${item.id}`);
    assert.ok(item.question.length > 10 && item.answer.length > 20);
  }

  assert.ok(filterFaqs({ category: 'cancellation' }).length >= 2);
  assert.ok(filterFaqs({ query: 'whatsapp' }).length >= 1);
  assert.equal(filterFaqs({ query: 'xyznonexistenttoken999' }).length, 0);

  const allText = ALL_FAQS.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.equal(/30 days|50% refund|100% refund|₹\d|\$\d|we offer 24\/7|founded in 20/i.test(allText), false, 'Invented guarantee/price found in FAQs');
});

test('all 6 legal policy drafts stay honest, match active storage keys, and avoid invented fees', () => {
  assert.equal(LEGAL_NAV_ITEMS.length, 6);
  const expectedKeys = ['privacy', 'terms', 'booking', 'cancellation', 'refund', 'cookies'];
  for (const key of expectedKeys) {
    const p = getLegalPolicy(key);
    assert.ok(p, `Missing legal policy: ${key}`);
    assert.equal(p.approvalStatus, 'draft_pending_review');
    assert.ok(Array.isArray(p.pendingItems) && p.pendingItems.length >= 2, `Missing pending owner items on ${key}`);
    assert.ok(p.sections.length >= 3, `Too few sections on ${key}`);
    const bodyText = p.sections.map((s) => [...s.paragraphs, ...(s.list || [])].join(' ')).join(' ');
    assert.equal(/50% refund|within 7 business days|non-refundable deposit of|Rs\.?\s?\d|₹\d|\$\d|legally approved/i.test(bodyText), false, `Invented policy clause in ${key}`);
  }
  assert.equal(getLegalPolicy('nonexistent'), null);

  // Cookie policy must reflect exact localStorage keys used by the app
  const cookieText = LEGAL_POLICIES.cookies.sections.flatMap((s) => s.list || []).join(' ');
  for (const keyVal of Object.values(STORAGE_KEYS)) {
    if (keyVal.startsWith('sh_')) {
      assert.ok(cookieText.includes(keyVal), `Cookie policy missing active storage key ${keyVal}`);
    }
  }
});

test('institutional routes, nav highlights, and footer link groups are completely wired', () => {
  const app = fs.readFileSync('src/App.jsx', 'utf8');
  for (const routeVal of [
    'ROUTES.ABOUT',
    'ROUTES.FAQS',
    'ROUTES.PRIVACY',
    'ROUTES.TERMS',
    'ROUTES.BOOKING_POLICY',
    'ROUTES.CANCELLATION_POLICY',
    'ROUTES.REFUND_POLICY',
    'ROUTES.COOKIE_POLICY',
  ]) {
    assert.ok(app.includes(`path={${routeVal}}`), `App.jsx missing route ${routeVal}`);
  }

  assert.equal(getNavActiveId(ROUTES.ABOUT), 'about');
  assert.equal(getNavActiveId(ROUTES.FAQS), 'contact');
  assert.ok(PRIMARY_NAV.some((item) => item.path === ROUTES.ABOUT));

  const sections = getFooterSections();
  assert.deepEqual(sections.map((s) => s.id), ['explore', 'company', 'support', 'legal']);
  const footerLinks = sections.flatMap((s) => s.links.map((l) => l.to));
  for (const required of [
    ROUTES.ABOUT,
    ROUTES.CONTACT,
    ROUTES.FAQS,
    ROUTES.PRIVACY,
    ROUTES.TERMS,
    ROUTES.CANCELLATION_POLICY,
    ROUTES.REFUND_POLICY,
    ROUTES.BOOKING_POLICY,
    ROUTES.COOKIE_POLICY,
  ]) {
    assert.ok(footerLinks.includes(required), `Footer missing link to ${required}`);
  }
});

test('institutional pages preserve brand identity, single H1, honesty, and zero PartnerLogos imports', () => {
  const files = [
    'src/pages/AboutPage.jsx',
    'src/pages/FaqsPage.jsx',
    'src/pages/LegalPolicyPage.jsx',
    'src/pages/Contact.jsx',
    'src/components/institutional/HowItWorksTimeline.jsx',
    'src/components/institutional/FaqExplorer.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy styling token in ${file}`);
    assert.equal(src.includes('href="#"'), false, `Placeholder # href in ${file}`);
    assert.equal(/PartnerLogos|Emirates|Qatar Airways|founded in 20|10,000\+|4\.9★|award-winning|24\/7 support/i.test(src), false, `Unverified claim in ${file}`);
  }

  for (const page of ['src/pages/AboutPage.jsx', 'src/pages/FaqsPage.jsx', 'src/pages/LegalPolicyPage.jsx', 'src/pages/Contact.jsx']) {
    const src = fs.readFileSync(page, 'utf8');
    const h1Count = (src.match(/<h1[\s>]/g) || []).length;
    assert.equal(h1Count, 1, `Expected 1 H1 in ${page}, got ${h1Count}`);
  }

  const contact = fs.readFileSync('src/pages/Contact.jsx', 'utf8');
  assert.ok(contact.includes('UnifiedInquiryFlow'));
  assert.ok(contact.includes('getFaqsByIds(CONTACT_FAQ_IDS)'));
  assert.ok(!contact.includes('iframe'), 'Contact.jsx must not embed a fake office map');
});
