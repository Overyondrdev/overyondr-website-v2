// robots.txt for the production hosts (www.overyondr.com, overyondr.com), served by worker/index.js once a host is in
// PUBLIC_HOSTS. Dev hosts keep public/robots.txt (behind the sign-in, plus X-Robots-Tag: noindex).
//
// AI crawlers: the owner's switch.
//   false (default): mirror the live Squarespace robots.txt as it is today (checked 7 December 2026). It names these
//                    crawlers in the same group as `User-agent: *`, so they get the same rules as every other crawler:
//                    they are NOT blocked from the site, only from the query-string duplicate pages.
//   true:            block them from the whole site (`Disallow: /` in a group of their own). Search engines and
//                    Google's ad crawlers are not affected.
export const BLOCK_AI_CRAWLERS = false;

// The user agents the live robots.txt lists (same order), apart from Google's AdsBot ones below.
export const AI_CRAWLERS = [
  'AI2Bot',
  'Ai2Bot-Dolma',
  'aiHitBot',
  'Amazonbot',
  'anthropic-ai',
  'Applebot-Extended',
  'Bytespider',
  'CCBot',
  'ClaudeBot',
  'cohere-ai',
  'cohere-training-data-crawler',
  'DuckAssistBot',
  'FacebookBot',
  'Google-Extended',
  'GoogleOther',
  'GoogleOther-Image',
  'GoogleOther-Video',
  'GPTBot',
  'img2dataset',
  'Meta-ExternalAgent',
  'MyCentralAIScraperBot',
  'omgili',
  'omgilibot',
  'Quora-Bot',
  'TikTokSpider',
  'YouBot',
];

// Google's ad crawlers ignore `User-agent: *` unless named, so the live file names them too.
const ADS_CRAWLERS = ['AdsBot-Google', 'AdsBot-Google-Mobile', 'AdsBot-Google-Mobile-Apps'];

// Query-string duplicates of the blog that the live file keeps out of search (the Squarespace system paths it also
// lists, such as /config and /api/, don't exist on V2).
const RULES = [
  'Allow: /',
  'Disallow: /*?author=*',
  'Disallow: /*&author=*',
  'Disallow: /*?tag=*',
  'Disallow: /*&tag=*',
  'Disallow: /*?month=*',
  'Disallow: /*&month=*',
  'Disallow: /*?view=*',
  'Disallow: /*&view=*',
  'Disallow: /*?reversePaginate=*',
  'Disallow: /*&reversePaginate=*',
];

const agents = (list) => list.map((ua) => `User-agent: ${ua}`);

export function productionRobots(origin = 'https://www.overyondr.com') {
  const lines = ['# overyondr.com'];
  if (BLOCK_AI_CRAWLERS) lines.push(...agents(AI_CRAWLERS), 'Disallow: /', '');
  else lines.push(...agents(AI_CRAWLERS));
  lines.push(
    ...agents(ADS_CRAWLERS),
    'User-agent: *',
    ...RULES,
    '',
    `Sitemap: ${origin}/sitemap-index.xml`,
    '',
  );
  return lines.join('\n');
}
