// The V2 Worker: every request runs through here first (wrangler.jsonc: assets.run_worker_first = true), then the
// built Astro site in dist/ is served through the ASSETS binding.
//
//   1. Sign-in: every request, static files included, needs a Yondr Google sign-in (the shared `yondr_session`
//      cookie, checked with ./yondr-session.js). Cloudflare Access is set to Bypass for overyondrdev.com, so this
//      check is the only thing keeping the site private. See docs/PLATFORM.md in overyondr-website-v1.
//   2. Redirects and headers from public/_redirects and public/_headers. Cloudflare does not apply those files to
//      responses that a Worker returns, so they are applied here (same rules, same file format).
//   3. On the dev domain only: the feedback widget script and an X-Robots-Tag: noindex header.
//   4. On the production hosts, once they are in PUBLIC_HOSTS (nothing before the cutover): overyondr.com -> www 301,
//      HSTS and a Content-Security-Policy, and the production robots.txt (./robots.js).
//   After the sign-in check: the brand fonts at /fonts/* (Exposure and Milling, 205TF) from the private R2 bucket
//      (binding YONDR_FONTS) with ./yondr-fonts.js, an unchanged copy of overyondr-website-v1 scripts/shared/fonts.js,
//      only to a signed-in person, on every host: a public host (once there is one) gets no fonts for a signed-out
//      visitor (owner's decision, 11 Dec 2026: internal use only; handbook 13 "Brand type").
//   Everywhere, after the sign-in check: a 301 for trailing slashes (/about/ -> /about) and the old blog feed URL
//   /blog?format=rss served from /rss.xml.
import { yondrUser, loginUrl } from './yondr-session.js';
import { productionRobots } from './robots.js';
import { serveFont } from './yondr-fonts.js';
import redirectsText from '../public/_redirects';
import headersText from '../public/_headers';

// Hosts that are public (no sign-in). Empty until the overyondr.com cutover, after sign-off. Everything else,
// including any host added by mistake, needs a Yondr sign-in.
const PUBLIC_HOSTS = new Set([]);

// The production site. The apex redirects to www (as Squarespace did) and both get HSTS and the CSP below, but only
// while they are in PUBLIC_HOSTS, so none of this does anything before the cutover.
const CANONICAL_HOST = 'www.overyondr.com';
const APEX_HOST = 'overyondr.com';
// No includeSubDomains: other overyondr.com subdomains (email tracking links, vendors) are not ours to force to HTTPS.
const HSTS = 'max-age=31536000';
// 'enforce' sends Content-Security-Policy; 'report-only' sends Content-Security-Policy-Report-Only (violations show
// in the browser console only). Analytics or form services added at cutover need their hosts added in csp().
const CSP_MODE = 'enforce';

// The dev domain (and local `wrangler dev`): noindex, plus the feedback widget.
const DEV_HOST = /(^|\.)overyondrdev\.com$|^(localhost|127\.0\.0\.1)$/;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)$/;
const WIDGET =
  '<script src="https://feedback.overyondrdev.com/widget.js" data-project="v2" data-toolbar="website" defer></script>';

// ---------------------------------------------------------------- _redirects / _headers
// _redirects: "<from> <to> [status]" per line; a trailing * in <from> becomes :splat in <to>. Lines starting with #
// are comments; a # inside a line is part of the URL (e.g. /products#lockbox).
const REDIRECTS = redirectsText
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [from, to, status] = l.split(/\s+/);
    return { from, to, status: Number(status) || 301 };
  });

// _headers: a URL pattern line, then indented "Name: value" lines.
const HEADER_RULES = [];
for (const line of headersText.split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (/^\s/.test(line)) {
    const i = line.indexOf(':');
    const rule = HEADER_RULES[HEADER_RULES.length - 1];
    if (rule && i > 0) rule.set.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
  } else {
    const pattern = line.trim();
    HEADER_RULES.push({ pattern, isUrl: /^https?:/.test(pattern), regex: patternToRegex(pattern), set: [] });
  }
}

function patternToRegex(p) {
  const esc = p
    .replace(/^http:/, 'https:')
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '(.*)')
    .replace(/:[A-Za-z]\w*/g, '[^/.]+');
  return new RegExp('^' + esc + '$');
}

function findRedirect(url) {
  for (const r of REDIRECTS) {
    if (r.from.endsWith('*')) {
      const base = r.from.slice(0, -1);
      if (url.pathname.startsWith(base))
        return { to: r.to.replace(':splat', url.pathname.slice(base.length)), status: r.status };
    } else if (r.from === url.pathname) return r;
  }
  return null;
}

function redirectTo(hop, url) {
  const target = new URL(hop.to, url);
  // Keep the visitor's query string unless the rule sets its own.
  if (!target.search && url.search) target.search = url.search;
  return new Response(null, { status: hop.status, headers: { location: target.href } });
}

function applyHeaders(res, url) {
  for (const rule of HEADER_RULES) {
    const subject = rule.isUrl ? 'https://' + url.hostname + url.pathname : url.pathname;
    if (rule.regex.test(subject)) for (const [k, v] of rule.set) res.headers.set(k, v);
  }
}

// ---------------------------------------------------------------- production headers
// What V2 loads (December 2026): its own files; inline style attributes and <style> blocks from Astro; inline
// <script>s, which the Worker gives a per-request nonce (they are all part of the build); YouTube posters
// (i.ytimg.com) and the click-to-load YouTube (nocookie) and Vimeo players.
function csp(nonce) {
  return [
    "default-src 'self'",
    // Cloudflare Web Analytics (cookieless; owner, 2 Jan 2027): the zone adds its beacon to HTML pages.
    `script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://i.ytimg.com",
    "font-src 'self'",
    "media-src 'self'",
    "connect-src 'self' https://cloudflareinsights.com",
    'frame-src https://www.youtube-nocookie.com https://player.vimeo.com',
    "form-action 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
}

function productionResponse(res) {
  res.headers.set('Strict-Transport-Security', HSTS);
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const name = CSP_MODE === 'enforce' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only';
  res.headers.set(name, csp(nonce));
  return new HTMLRewriter()
    .on('script:not([src])', {
      element(el) {
        el.setAttribute('nonce', nonce);
      },
    })
    .transform(res);
}

function movedTo(location) {
  return new Response(null, { status: 301, headers: { location } });
}

// ---------------------------------------------------------------- sign-in
async function currentUser(request, env, url) {
  // DEV_EMAIL is set only in a local .dev.vars file and only honoured on localhost, never on a deployed host.
  if (env.DEV_EMAIL && LOCAL_HOST.test(url.hostname)) return { email: String(env.DEV_EMAIL).toLowerCase() };
  return yondrUser(request, env).catch(() => null);
}

function signInRequired(request) {
  if (request.method === 'GET' || request.method === 'HEAD')
    return new Response(null, {
      status: 302,
      headers: { location: loginUrl(request), 'cache-control': 'no-store' },
    });
  return new Response(JSON.stringify({ error: 'Please sign in with your Yondr Google account.' }), {
    status: 401,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

// ---------------------------------------------------------------- Worker
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const dev = DEV_HOST.test(url.hostname);
    const isPublic = PUBLIC_HOSTS.has(url.hostname);

    const user = await currentUser(request, env, url);
    if (!isPublic && !user) return signInRequired(request);

    // The brand fonts: signed in only, never to a signed-out visitor of a public host. Anything else is a 404.
    if (url.pathname.startsWith('/fonts/')) {
      const font = await serveFont(request, env, { signedIn: !!user });
      if (font) return font;
      return new Response('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' },
      });
    }

    // overyondr.com/<path> -> https://www.overyondr.com/<path> (only once the apex is public).
    if (isPublic && url.hostname === APEX_HOST)
      return movedTo(`https://${CANONICAL_HOST}${url.pathname}${url.search}`);

    // /about/ -> /about as a 301 (the ASSETS binding would answer 307). Leading slashes are collapsed too, so the
    // Location is always a path on this host (never //other.host).
    if (url.pathname.length > 1 && url.pathname.endsWith('/'))
      return movedTo('/' + url.pathname.replace(/^\/+|\/+$/g, '') + url.search);

    const feed =
      url.pathname === '/rss.xml' || (url.pathname === '/blog' && url.searchParams.get('format') === 'rss');
    let res;
    if (isPublic && !dev && url.pathname === '/robots.txt') {
      res = new Response(productionRobots(`https://${CANONICAL_HOST}`), {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    } else if (feed) {
      // /rss.xml, and the old Squarespace feed URL /blog?format=rss.
      res = await env.ASSETS.fetch(new Request(new URL('/rss.xml', url), request));
    } else {
      const hop = findRedirect(url);
      res = hop ? redirectTo(hop, url) : await env.ASSETS.fetch(request);
    }
    // not_found_handling (404 page) is applied by the ASSETS binding.
    res = new Response(res.body, res);
    applyHeaders(res, url);
    if (feed && res.ok) res.headers.set('content-type', 'application/rss+xml; charset=utf-8');
    if (!dev) return isPublic ? productionResponse(res) : res;

    res.headers.set('X-Robots-Tag', 'noindex');
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
    return new HTMLRewriter()
      .on('body', {
        element(el) {
          el.append(WIDGET, { html: true });
        },
      })
      .transform(res);
  },
};
