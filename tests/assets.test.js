import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  HERO_MEDIA,
  STATE_IMAGE_MAP,
  DESTINATION_IMAGE_MAP,
  getResponsivePicture,
  resolveCityImage,
  PACKAGE_IMAGE_MAP,
  EXPERIENCE_IMAGE_MAP,
  GALLERY_IMAGE_MAP,
  BANNER_IMAGE_MAP,
  CITY_IMAGE_MAP,
} from '../src/data/imageManifest.js';
import indiaDestinations from '../src/data/indiaDestinations.js';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { allPackageRecords } from '../src/data/packages.js';
import { GALLERY_ITEMS, TRAVEL_EXPERIENCES, FINAL_CTA_BG } from '../src/data/homeContent.js';

function assertLocalVariantsExist(publicJpgPath, label) {
  assert.ok(publicJpgPath.startsWith('/images/'), `${label}: expected local /images/ path, got ${publicJpgPath}`);
  const jpgDisk = `public${publicJpgPath}`;
  assert.ok(fs.existsSync(jpgDisk), `${label}: missing fallback JPEG ${jpgDisk}`);
  const pic = getResponsivePicture(publicJpgPath);
  assert.ok(pic, `${label}: failed getResponsivePicture(${publicJpgPath})`);
  const base = publicJpgPath.replace(/-960\.jpg$/, '');
  for (const variant of [`${base}-480.avif`, `${base}-960.avif`, `${base}-1600.avif`]) {
    assert.ok(fs.existsSync(`public${variant}`), `${label}: missing AVIF variant public${variant}`);
    const bytes = fs.statSync(`public${variant}`).size;
    assert.ok(bytes > 2000 && bytes < 600000, `${label}: unexpected AVIF size ${bytes} bytes for ${variant}`);
  }
}

test('hero AVIF and JPEG assets exist and stay significantly optimized', () => {
  for (const key of ['avif960', 'avif1600', 'fallbackJpg']) {
    const disk = `public${HERO_MEDIA[key]}`;
    assert.ok(fs.existsSync(disk), `Missing hero file: ${disk}`);
  }
  const avif1600 = fs.statSync(`public${HERO_MEDIA.avif1600}`).size;
  const avif960 = fs.statSync(`public${HERO_MEDIA.avif960}`).size;
  assert.ok(avif960 < 120_000, `Hero 960w AVIF too large: ${avif960}`);
  assert.ok(avif1600 < 280_000, `Hero 1600w AVIF too large: ${avif1600}`);
});

test('all 36 state/UT entries and 12 featured destinations have unique/valid local AVIF+JPEG assets', () => {
  assert.equal(Object.keys(STATE_IMAGE_MAP).length, 36);
  const seenStatePaths = new Set();
  for (const s of indiaDestinations) {
    assert.ok(s.image, `Missing image for state: ${s.state}`);
    assert.equal(seenStatePaths.has(s.image), false, `Duplicate state image reused for ${s.state}: ${s.image}`);
    seenStatePaths.add(s.image);
    assertLocalVariantsExist(s.image, `state:${s.state}`);
  }

  assert.equal(featuredDestinations.length, 12);
  for (const d of featuredDestinations) {
    assert.ok(d.image, `Missing image for destination: ${d.name}`);
    assertLocalVariantsExist(d.image, `dest:${d.name}`);
  }

  for (const [key, src] of Object.entries(DESTINATION_IMAGE_MAP)) {
    assertLocalVariantsExist(src, `destMap:${key}`);
  }

  assert.equal(resolveCityImage('varanasi-banaras', '/images/states/uttar-pradesh-960.jpg'), '/images/cities/varanasi-banaras-960.jpg');
  assert.equal(resolveCityImage('leh-ladakh', '/images/states/jammu-kashmir-960.jpg'), '/images/cities/leh-ladakh-960.jpg');
  assert.equal(resolveCityImage('unknown-city', '/images/states/goa-960.jpg'), '/images/states/goa-960.jpg');
});

test('every photo slot has its own file, all sizes, and a recorded licence', () => {
  const credits = JSON.parse(fs.readFileSync('src/data/imageCredits.json', 'utf8'));
  const slots = [
    STATE_IMAGE_MAP,
    CITY_IMAGE_MAP,
    PACKAGE_IMAGE_MAP,
    EXPERIENCE_IMAGE_MAP,
    GALLERY_IMAGE_MAP,
    BANNER_IMAGE_MAP,
  ].flatMap((map) => Object.values(map));
  slots.push(DESTINATION_IMAGE_MAP.goa, DESTINATION_IMAGE_MAP.kerala, DESTINATION_IMAGE_MAP.andaman);

  const sources = new Map();
  for (const src of slots) {
    assertLocalVariantsExist(src, src);
    const id = src.replace('/images/', '').replace('-960.jpg', '');
    const credit = credits[id];
    assert.ok(credit, `No credit recorded for ${id}`);
    assert.ok(credit.author && credit.license, `Incomplete credit for ${id}`);
    if (credit.page && credit.page !== 'https://commons.wikimedia.org/') {
      assert.equal(sources.has(credit.page), false, `${id} reuses the photo of ${sources.get(credit.page)}`);
      sources.set(credit.page, id);
    }
  }
});

test('all 10 package records and homepage visual slots use valid local assets', () => {
  assert.equal(allPackageRecords.length, 10);
  for (const { raw } of allPackageRecords) {
    const src = raw.image ?? raw.img;
    assert.ok(src, `Missing image for package: ${raw.slug}`);
    assertLocalVariantsExist(src, `pkg:${raw.slug}`);
  }

  for (const item of [...GALLERY_ITEMS, ...TRAVEL_EXPERIENCES]) {
    assertLocalVariantsExist(item.image ?? item.src, `home:${item.id}`);
  }
  assertLocalVariantsExist(FINAL_CTA_BG, 'home:FINAL_CTA_BG');
  assert.equal(GALLERY_ITEMS.length, 12);
});

test('source files contain zero leftover external Unsplash hotlinks or stock portraits', () => {
  const dirs = ['src', 'index.html'];
  const files = ['index.html'];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (/\.(jsx?|css|html)$/.test(e.name)) files.push(p);
    }
  };
  walk(dirs[0]);

  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8');
    assert.equal(content.includes('images.unsplash.com'), false, `External Unsplash URL found in ${f}`);
    assert.equal(content.includes('mixkit.co'), false, `Dead Mixkit URL found in ${f}`);
  }
});
