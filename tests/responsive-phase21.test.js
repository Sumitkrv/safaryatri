import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BREAKPOINTS, RESPONSIVE_VIEWPORT_MATRIX, Z_INDEX } from '../src/design-system/tokens.js';

test('responsive viewport matrix and z-index hierarchy cover all required Phase 21 tiers', () => {
  assert.deepEqual(BREAKPOINTS, [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920]);
  for (const w of [320, 360, 375, 390, 393, 414, 430, 480, 540, 600, 768, 820, 834, 1024, 1280, 1366, 1440, 1536, 1920, 2560]) {
    assert.ok(RESPONSIVE_VIEWPORT_MATRIX.includes(w), `Missing matrix width ${w}`);
  }
  assert.ok(Z_INDEX.sticky < Z_INDEX.nav);
  assert.ok(Z_INDEX.nav < Z_INDEX.dropdown);
  assert.ok(Z_INDEX.mobileNav < Z_INDEX.modal);
});

test('CSS avoids blanket overflow-x:hidden on body, protects 1024px navbar, and uses dvh drawer', () => {
  const css = fs.readFileSync('src/index.css', 'utf8');
  assert.ok(css.includes('overflow-x: clip;'), 'body must use overflow-x: clip so sticky remains intact');
  assert.ok(css.includes('100dvh'), 'mobile menu drawer must use 100dvh with fallback');
  assert.ok(css.includes('@media (min-width: 1024px) and (max-width: 1179px)'), '1024px navbar collision guard missing');
  assert.ok(css.includes('padding-top: env(safe-area-inset-top);'));
  assert.ok(css.includes('padding-bottom: env(safe-area-inset-bottom);'));
});

test('floating elements, sticky bars, and mobile InquiryStepper eliminate overlap and clipping', () => {
  const wa = fs.readFileSync('src/components/WhatsAppFloat.jsx', 'utf8');
  assert.ok(wa.includes("isPlanTrip ? 'hidden xl:flex'"), 'WhatsAppFloat must hide below xl on /plan-your-trip');

  const stepper = fs.readFileSync('src/components/inquiry/InquiryStepper.jsx', 'utf8');
  assert.ok(stepper.includes('grid grid-cols-5'), 'InquiryStepper must fit all 5 steps cleanly on 320px–430px mobile');
  assert.ok(!stepper.includes('min-w-max'), 'InquiryStepper must not clip horizontally on narrow mobile');

  const searchPage = fs.readFileSync('src/pages/SearchResults.jsx', 'utf8');
  assert.ok(searchPage.includes("top: 'var(--nav-h)'"), 'SearchResults sticky bar must align below solid 84px navbar');
  assert.ok(!searchPage.includes('#00CFC8'), 'SearchResults search icon must use approved brand palette');

  const destPage = fs.readFileSync('src/pages/DestinationPage.jsx', 'utf8');
  assert.ok(destPage.includes("top: 'var(--nav-h)'"), 'DestinationPage sticky bar must align below solid 84px navbar');
  assert.ok(destPage.includes('env(safe-area-inset-bottom)'), 'DestinationPage mobile bar must honor safe-area-inset-bottom');
  assert.ok(destPage.includes('aria-label="Close trip summary"'), 'DestinationPage drawer close needs accessible label');
  assert.ok(!/00CFC8|0EA5E9|0,207,200|0F766E|teal-700|cyan-400/i.test(destPage), 'Residual cyan/teal tokens must be cleared from DestinationPage');
  assert.ok(destPage.includes("Place{selectedPlaces.length === 1 ? '' : 's'}"), 'Sticky pill must pluralize Place/Places correctly');

  const contactPage = fs.readFileSync('src/pages/Contact.jsx', 'utf8');
  assert.ok(contactPage.includes('scroll-mt-24'), 'Contact inquiry anchor section must clear sticky navbar');

  const overlays = fs.readFileSync('src/components/ui/Overlays.jsx', 'utf8');
  assert.ok(overlays.includes('88dvh') && overlays.includes('86dvh'), 'Modal/Drawer must support dvh viewport heights');
  assert.ok(overlays.includes('safe-area-inset-bottom'), 'Bottom drawer must respect safe-area insets');

  const about = fs.readFileSync('src/pages/AboutPage.jsx', 'utf8');
  assert.ok(about.includes('64svh'), 'AboutPage hero must support svh viewport heights for iOS Safari');
});
