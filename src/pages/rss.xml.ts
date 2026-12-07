// RSS feed of the blog: /rss.xml. The Worker also serves it for the old Squarespace feed URL /blog?format=rss.
import type { APIRoute } from 'astro';
import { getPosts } from '../lib/blog';
import { site } from '../data/site';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site: base }) => {
  const posts = await getPosts();
  const root = base ?? new URL(site.url);
  const items = posts
    .map((p) => {
      const link = new URL(`/blog/${p.id}`, root).href;
      return [
        '<item>',
        `<title>${esc(p.data.title)}</title>`,
        `<link>${link}</link>`,
        `<guid isPermaLink="true">${link}</guid>`,
        `<pubDate>${p.data.date.toUTCString()}</pubDate>`,
        `<category>${esc(p.data.category)}</category>`,
        `<description>${esc(p.data.description)}</description>`,
        '</item>',
      ].join('');
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(`Blog | ${site.name}`)}</title>
<link>${new URL('/blog', root).href}</link>
<atom:link href="${new URL('/rss.xml', root).href}" rel="self" type="application/rss+xml" />
<description>${esc(site.description)}</description>
<language>en-us</language>
${items}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
};
