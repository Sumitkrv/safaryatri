import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveInquiry, inquiryFields } from '../src/data/inquiryContext.js';
import { packages, addons, featuredPackages, featuredOffer } from '../src/data/packages.js';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { popularDestinations, popularHref, getCityBySlug } from '../src/utils/searchDestinations.js';
import indiaDestinations from '../src/data/indiaDestinations.js';
import { submitInquiry } from '../src/utils/submitInquiry.js';

test('every package link resolves to that package', () => {
  for (const p of [...packages, ...addons, ...featuredPackages, featuredOffer]) {
    const context = resolveInquiry(`?type=package&package=${p.slug}`);
    assert.equal(context.packageName, p.name);
    assert.equal(context.unknown, false);
    assert.equal(inquiryFields(context)['Package ID'], p.slug);
    assert.ok(context.destination, `${p.slug} must not ask the visitor to type a destination`);
  }
});

test('every destination card link resolves to that destination', () => {
  for (const d of featuredDestinations) {
    const id = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    assert.equal(resolveInquiry(`?type=destination&destination=${id}`).destination, d.name);
  }
});

test('unknown or hostile ids fall back to a general inquiry', () => {
  for (const search of ['?type=package&package=nope', '?type=package', '?type=destination&destination=__proto__', '?type=destination&destination=<script>']) {
    const context = resolveInquiry(search);
    assert.equal(context.type, 'general', search);
    assert.equal(context.unknown, true, search);
    assert.equal(context.destination, '');
  }
  assert.equal(resolveInquiry('?type=toString').type, 'general');
});

test('popular destination links all point at something that exists', () => {
  for (const name of popularDestinations) {
    const url = new URL(popularHref(name), 'https://example.test');
    if (url.pathname === '/explore-india') {
      assert.ok(indiaDestinations.some((s) => s.state === url.searchParams.get('state')), name);
    } else {
      assert.ok(getCityBySlug(url.pathname.split('/').pop(), indiaDestinations), name);
    }
  }
});

test('submitInquiry only succeeds when the form service confirms it', async (t) => {
  const reply = (status, body) => async () => new Response(body, { status });
  t.mock.method(globalThis, 'fetch', reply(200, '{"success":true}'));
  await assert.doesNotReject(submitInquiry({ name: 'x' }));
  for (const [status, body] of [[200, '{"success":false,"message":"no"}'], [500, '{"success":true}'], [200, '<html>']]) {
    globalThis.fetch.mock.mockImplementation(reply(status, body));
    await assert.rejects(submitInquiry({ name: 'x' }));
  }
  globalThis.fetch.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(submitInquiry({ name: 'x' }));
});
