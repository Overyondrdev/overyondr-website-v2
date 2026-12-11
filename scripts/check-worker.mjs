// Checks the Worker as it will behave before AND after the overyondr.com cutover, without changing anything public.
// Run after `npm run build`:
//
//   npm run check:worker                 HTTP checks (Host headers) against two local `wrangler dev` Workers
//   npm run check:worker -- --browser    also loads every built page in Chromium on the simulated www.overyondr.com
//                                        and fails on any Content-Security-Policy violation
//   ... --report-only                    the browser pass with the CSP in report-only mode (try a CSP change first)
//
// Worker 1 is worker/index.js exactly as committed (PUBLIC_HOSTS empty: every host needs the sign-in).
// Worker 2 is a scratch copy in .wrangler/check/ (git-ignored) with PUBLIC_HOSTS set to the production hosts, i.e.
// the flipped state. Nothing is deployed, and the copy is never committed.
// The brand fonts (/fonts/*, worker/yondr-fonts.js): signed out they get the sign-in redirect (private hosts) or a 404
// (public hosts after the flip); signed in (localhost with a scratch DEV_EMAIL on Worker 2), a stand-in file put in
// its local bucket (a few bytes, not a font) comes back as font/woff2, same-origin only, privately cached.
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { join } from 'node:path';
import { ROOT } from './quality/lib.mjs';

const args = process.argv.slice(2);
const BROWSER = args.includes('--browser');
const REPORT_ONLY = args.includes('--report-only');
const DIR = join(ROOT, '.wrangler/check');

await access(join(ROOT, 'dist/index.html')).catch(() => {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
});
await mkdir(DIR, { recursive: true });

// ------------------------------------------------------------------ the two Workers
const source = await readFile(join(ROOT, 'worker/index.js'), 'utf8');
const relink = (js) =>
  js
    .replace("'./yondr-session.js'", "'../../worker/yondr-session.js'")
    .replace("'./robots.js'", "'../../worker/robots.js'")
    .replace("'./yondr-fonts.js'", "'../../worker/yondr-fonts.js'")
    .replace(/'\.\.\/public\//g, "'../../public/");
if (!/const PUBLIC_HOSTS = new Set\(\[\]\);/.test(source))
  throw new Error('worker/index.js: PUBLIC_HOSTS is not the empty set this check expects');
let flipped = relink(source).replace(
  'const PUBLIC_HOSTS = new Set([]);',
  "const PUBLIC_HOSTS = new Set(['www.overyondr.com', 'overyondr.com']);",
);
if (REPORT_ONLY) flipped = flipped.replace("const CSP_MODE = 'enforce';", "const CSP_MODE = 'report-only';");
await writeFile(join(DIR, 'as-committed.js'), relink(source));
await writeFile(join(DIR, 'flipped.js'), flipped);

const wrangler = JSON.parse(
  (await readFile(join(ROOT, 'wrangler.jsonc'), 'utf8'))
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,(\s*[}\]])/g, '$1'),
);
for (const name of ['as-committed', 'flipped']) {
  const config = {
    ...wrangler,
    name: `check-${name}`,
    main: `${name}.js`,
    assets: { ...wrangler.assets, directory: '../../dist' },
    rules: [{ type: 'Text', globs: ['**/_redirects', '**/_headers'], fallthrough: true }],
  };
  delete config.routes; // no custom domain: the Host header of each request is used as-is
  // Worker 2 only: a fictional DEV_EMAIL, honoured on localhost only, for the signed-in font check.
  if (name === 'flipped') config.vars = { ...config.vars, DEV_EMAIL: 'you@overyondr.com' };
  await writeFile(join(DIR, `${name}.json`), JSON.stringify(config, null, 2));
}
const FONT = '/fonts/205tf-exposure-20-61ae5f52.woff2';
await writeFile(join(DIR, 'stand-in.bin'), 'not a font');
execFileSync(
  'npx',
  [
    'wrangler',
    'r2',
    'object',
    'put',
    `yondr-v1-licensed-fonts${FONT}`,
    '--local',
    '--config',
    join(DIR, 'flipped.json'),
    '--persist-to',
    join(DIR, 'state-flipped'),
    '--file',
    join(DIR, 'stand-in.bin'),
  ],
  { cwd: ROOT, stdio: 'ignore' },
);

function startWorker(name, port) {
  const child = spawn(
    'npx',
    [
      'wrangler',
      'dev',
      '--config',
      join(DIR, `${name}.json`),
      '--port',
      String(port),
      '--ip',
      '127.0.0.1',
      '--inspector-port',
      String(port + 100),
      '--persist-to',
      join(DIR, `state-${name}`),
    ],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  child.stdout.on('data', (d) => (log += d));
  child.stderr.on('data', (d) => (log += d));
  return { child, port, log: () => log };
}

function get(port, host, path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ host: '127.0.0.1', port, path, method, headers: { host } }, (res) => {
      let body = '';
      res.setEncoding('latin1');
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        // wrangler dev serves plain http; deployed, the same redirect is https.
        if (res.headers.location)
          res.headers.location = res.headers.location.replace(/^http:\/\//, 'https://');
        resolve({ status: res.statusCode, headers: res.headers, body });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function ready(w) {
  for (let i = 0; i < 120; i++) {
    try {
      await get(w.port, 'v2.overyondrdev.com', '/robots.txt');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error(`wrangler dev on :${w.port} did not start:\n${w.log()}`);
}

// ------------------------------------------------------------------ HTTP checks
const problems = [];
let passed = 0;
async function expect(w, host, path, label, test) {
  const res = await get(w.port, host, path);
  const why = test(res);
  if (why === true) passed++;
  else problems.push(`${label}: ${host}${path} -> ${res.status} ${res.headers.location ?? ''} (${why})`);
  return res;
}
const LOGIN = /^https:\/\/auth\.overyondrdev\.com\/login/;
const WIDGET = 'feedback.overyondrdev.com/widget.js';
const signIn = (r) => (r.status === 302 && LOGIN.test(r.headers.location) ? true : 'expected 302 to sign-in');
const moved = (to) => (r) => (r.status === 301 && r.headers.location === to ? true : `expected 301 to ${to}`);

// CHECK_WORKER_PORT moves both Workers (port and port + 1) when 8801/8802 are taken on this machine.
const PORT = Number(process.env.CHECK_WORKER_PORT) || 8801;
const committed = startWorker('as-committed', PORT);
const flippedW = startWorker('flipped', PORT + 1);
try {
  await Promise.all([ready(committed), ready(flippedW)]);

  // As committed: every host is private, whatever the path.
  for (const host of ['www.overyondr.com', 'overyondr.com', 'v2.overyondrdev.com', 'example.com'])
    for (const path of ['/', '/about/', '/robots.txt', '/blog?format=rss', '/s/Forbes_Yondr.pdf', FONT])
      await expect(committed, host, path, 'as committed', signIn);

  // Flipped: the dev host is still private, with the same answers as today.
  for (const path of ['/', '/about/', '/robots.txt', '/sitemap.xml', '/blog?format=rss'])
    await expect(flippedW, 'v2.overyondrdev.com', path, 'flipped, dev host', signIn);
  await expect(flippedW, 'example.com', '/', 'flipped, unknown host', signIn);

  // Flipped: apex -> www, path and query kept.
  await expect(flippedW, 'overyondr.com', '/', 'flipped, apex', moved('https://www.overyondr.com/'));
  await expect(
    flippedW,
    'overyondr.com',
    '/about?x=1',
    'flipped, apex',
    moved('https://www.overyondr.com/about?x=1'),
  );

  // Flipped: www is public and production-clean.
  const W = 'www.overyondr.com';
  const home = await expect(flippedW, W, '/', 'flipped, www home', (r) =>
    r.status !== 200
      ? 'expected 200'
      : r.headers['x-robots-tag']
        ? 'has X-Robots-Tag'
        : r.body.includes(WIDGET)
          ? 'has the feedback widget'
          : !/max-age=\d+/.test(r.headers['strict-transport-security'] ?? '')
            ? 'no HSTS'
            : !(r.headers['content-security-policy'] ?? r.headers['content-security-policy-report-only'])
              ? 'no CSP'
              : true,
  );
  const policy =
    home.headers['content-security-policy'] ?? home.headers['content-security-policy-report-only'] ?? '';
  const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
  const inline = [...home.body.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)];
  if (!nonce || !inline.length || inline.some((m) => !m[1].includes(`nonce="${nonce}"`)))
    problems.push('flipped, www home: inline <script>s do not all carry the CSP nonce');
  else passed++;

  await expect(flippedW, W, '/about/', 'flipped, trailing slash', moved('/about'));
  await expect(flippedW, W, '/blog/tag/Yondr/', 'flipped, trailing slash', moved('/blog/tag/Yondr'));
  await expect(flippedW, W, '//evil.example/', 'flipped, no open redirect', moved('/evil.example'));
  await expect(flippedW, W, '/blog/tag/Yondr', 'flipped, blog tag', moved('https://www.overyondr.com/blog'));
  await expect(flippedW, W, '/phone-free-schools?utm_source=x', 'flipped, legacy URL', (r) =>
    r.status === 301 &&
    r.headers.location === 'https://www.overyondr.com/spaces/education/schools?utm_source=x'
      ? true
      : 'expected 301 to /spaces/education/schools with the query',
  );
  await expect(
    flippedW,
    W,
    '/sitemap.xml',
    'flipped, sitemap',
    moved('https://www.overyondr.com/sitemap-index.xml'),
  );
  await expect(flippedW, W, '/sitemap-index.xml', 'flipped, sitemap index', (r) =>
    r.status === 200 ? true : 'expected 200',
  );
  for (const path of ['/blog?format=rss', '/rss.xml'])
    await expect(flippedW, W, path, 'flipped, RSS', (r) =>
      r.status === 200 && /rss\+xml/.test(r.headers['content-type']) && r.body.includes('<rss')
        ? true
        : 'expected 200 application/rss+xml',
    );
  await expect(flippedW, W, '/robots.txt', 'flipped, robots.txt', (r) =>
    r.status !== 200
      ? 'expected 200'
      : !r.body.includes('Sitemap: https://www.overyondr.com/sitemap-index.xml')
        ? 'no Sitemap line'
        : !/User-agent: GPTBot/.test(r.body)
          ? 'does not name the AI crawlers'
          : r.headers['x-robots-tag']
            ? 'has X-Robots-Tag'
            : true,
  );
  await expect(flippedW, W, '/s/Forbes_Yondr.pdf', 'flipped, download', (r) =>
    r.status === 200 && /pdf/.test(r.headers['content-type']) ? true : 'expected 200 application/pdf',
  );
  await expect(flippedW, W, '/favicon.ico', 'flipped, favicon', (r) =>
    r.status === 200 ? true : 'expected 200',
  );
  await expect(flippedW, W, '/nope', 'flipped, 404', (r) =>
    r.status === 404 && r.body.includes('<html') ? true : 'expected the 404 page with status 404',
  );

  // The brand fonts: never to a signed-out visitor, even on a public host; signed in, served same-origin only.
  await expect(flippedW, W, FONT, 'flipped, brand font signed out', (r) =>
    r.status === 404 ? true : 'expected 404 (fonts are for signed-in people only)',
  );
  await expect(flippedW, 'v2.overyondrdev.com', FONT, 'flipped, brand font on the dev host', signIn);
  await expect(flippedW, 'localhost', FONT, 'brand font signed in', (r) =>
    r.status !== 200
      ? 'expected 200'
      : r.headers['content-type'] !== 'font/woff2'
        ? 'expected font/woff2'
        : r.headers['access-control-allow-origin']
          ? 'has a CORS header'
          : r.headers['cross-origin-resource-policy'] !== 'same-origin'
            ? 'expected Cross-Origin-Resource-Policy: same-origin'
            : !/^private,.*immutable/.test(r.headers['cache-control'] ?? '')
              ? 'expected private, immutable caching'
              : true,
  );
  await expect(flippedW, 'localhost', '/fonts/205tf-unknown.woff2', 'unknown font signed in', (r) =>
    r.status === 404 ? true : 'expected 404',
  );

  console.log(`Worker HTTP checks: ${passed} passed, ${problems.length} failed.`);

  if (BROWSER) await browserPass(flippedW.port);
} finally {
  committed.child.kill();
  flippedW.child.kill();
}

if (problems.length) {
  console.error('\n' + problems.map((p) => '  x ' + p).join('\n'));
  process.exit(1);
}
console.log(
  'OK: private before the flip; after it, www public and clean, apex 301, dev host still signed in.',
);

// ------------------------------------------------------------------ CSP in a real browser
async function browserPass(port) {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    console.log('Browser pass skipped: Playwright is not installed.');
    return;
  }
  const sitemap = await readFile(join(ROOT, 'dist/sitemap-0.xml'), 'utf8');
  const pages = [...sitemap.matchAll(/<loc>https:\/\/www\.overyondr\.com([^<]*)<\/loc>/g)].map(
    (m) => m[1] || '/',
  );
  const browser = await chromium.launch();
  const context = await browser.newContext();
  // Every request for www.overyondr.com goes to the local flipped Worker with that Host header; anything else is
  // blocked here (after the browser's CSP check, which is what this pass is about).
  await context.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'www.overyondr.com') return route.abort();
    const res = await get(port, 'www.overyondr.com', u.pathname + u.search, route.request().method());
    const headers = { ...res.headers };
    delete headers['content-length'];
    await route.fulfill({ status: res.status, headers, body: Buffer.from(res.body, 'latin1') });
  });
  await context.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.__csp.push(`${e.violatedDirective} ${e.blockedURI || '(inline)'}`),
    );
  });
  const violations = [];
  for (const path of pages) {
    const page = await context.newPage();
    const console_ = [];
    page.on('console', (m) => /Content.Security.Policy/i.test(m.text()) && console_.push(m.text()));
    await page.goto(`https://www.overyondr.com${path}`, { waitUntil: 'load', timeout: 30000 });
    if (process.env.CHECK_WORKER_VERBOSE) console.log('  ' + path);
    // Click-to-load videos create their player iframe on click: check frame-src too.
    const play = page.locator('button.ve-play').first();
    if (await play.count()) await play.click().catch(() => {});
    await page.waitForTimeout(150);
    const found = [...(await page.evaluate(() => window.__csp)), ...console_];
    if (found.length) violations.push(`${path}: ${[...new Set(found)].join(' | ')}`);
    await page.close();
  }
  await browser.close();
  console.log(`CSP browser pass (${REPORT_ONLY ? 'report-only' : 'enforced'}): ${pages.length} pages.`);
  if (violations.length) problems.push(...violations.map((v) => 'CSP ' + v));
}
