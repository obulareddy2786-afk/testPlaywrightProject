// Small, non-assertion helpers shared across specs.

/** Returns a same-origin hash-anchor id from an href such as "/#how" or "#how". */
function hashIdFromHref(href) {
  const idx = href.indexOf('#');
  return idx === -1 ? null : href.slice(idx + 1);
}

/** Returns a list of all anchor hrefs in the current document (evaluated in page). */
async function collectLinks(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('a[href]')].map((a) => ({
      text: a.innerText.trim(),
      href: a.getAttribute('href'),
    }))
  );
}

/** Builds a URL on the base origin for a given path, tolerating special characters. */
function absoluteUrl(baseURL, path) {
  return new URL(path, baseURL).toString();
}

module.exports = { hashIdFromHref, collectLinks, absoluteUrl };
