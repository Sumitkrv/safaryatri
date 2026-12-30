// Shared DOM helpers for safe head metadata & JSON-LD management (Phase 23).
// Reused by SeoManager, DestinationDetailPage, and PackageDetailPage.

export function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  const created = !el;
  const prev = el?.getAttribute('content') ?? null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return () => {
    if (created) el.remove();
    else if (prev !== null) el.setAttribute('content', prev);
  };
}

export function setCanonicalLink(href) {
  const selector = 'link[rel="canonical"]';
  let el = document.head.querySelector(selector);
  const created = !el;
  const prev = el?.getAttribute('href') ?? null;
  if (!href) {
    if (el) el.remove();
    return () => {
      if (el && prev !== null) {
        const restored = document.createElement('link');
        restored.setAttribute('rel', 'canonical');
        restored.setAttribute('href', prev);
        document.head.appendChild(restored);
      }
    };
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
  return () => {
    if (created) el.remove();
    else if (prev !== null) el.setAttribute('href', prev);
  };
}

export function setJsonLdScript(id, payload) {
  let el = document.getElementById(id);
  const created = !el;
  const prev = el?.textContent ?? null;
  const serialized = payload ? JSON.stringify(payload) : '';
  if (!serialized) {
    if (el) el.remove();
    return () => {
      if (el && prev !== null) {
        const restored = document.createElement('script');
        restored.type = 'application/ld+json';
        restored.id = id;
        restored.textContent = prev;
        document.head.appendChild(restored);
      }
    };
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = serialized;
  return () => {
    if (created) el.remove();
    else if (prev !== null) el.textContent = prev;
  };
}
