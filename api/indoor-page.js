// api/indoor-page.js — jogous.io/indoor/:venueId (routed here by vercel.json,
// before the SPA catch-all). Same split as api/crew-page.js: link-preview
// crawlers never run JS, so they get static HTML carrying this indoor's
// name, city and banner in the og: tags; real visitors get the SPA's
// index.html, where src/IndoorPage.jsx draws the page.
//
// venues/{id} is readable by anyone once approved (firestore.rules), so the
// plain REST read works without credentials; anything else reads as missing.
import { fetchPublicDoc, escapeHtml } from './_firestoreRest.js';
import { SITE_URL } from './_shareStyles.js';

export const config = { runtime: 'edge' };

const CRAWLER_UA_PATTERN =
  /facebookexternalhit|Facebot|Twitterbot|WhatsApp|Slackbot|Discordbot|TelegramBot|LinkedInBot|Googlebot|bingbot|Applebot|SkypeUriPreview|vkShare|W3C_Validator|redditbot|Pinterest|YandexBot|DuckDuckBot|Iframely|Embedly|Bufferbot|Google-InspectionTool/i;

export default async function handler(request) {
  const url = new URL(request.url);
  const venueId = url.searchParams.get('venueId') || '';
  const userAgent = request.headers.get('user-agent') || '';

  if (!CRAWLER_UA_PATTERN.test(userAgent)) {
    const appShell = await fetch(new URL('/index.html', url.origin));
    const html = await appShell.text();
    return new Response(html, {
      status: appShell.status,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  }

  const result = await fetchPublicDoc('venues', venueId);
  const venue = result.status === 'ok' && result.data.status === 'approved' ? result.data : null;

  const name = venue?.name || 'An indoor on Jogo';
  const title = venue ? `${name} · Indoor on Jogo` : 'Indoor soccer on Jogo';
  const description = venue
    ? `${venue.city ? `${venue.city} · ` : ''}See upcoming pickups and join in seconds, no app needed.`
    : 'Find pickups and indoor games near you on Jogo.';
  const image = venue?.bannerUrl || venue?.logoUrl || `${SITE_URL}/jogo-app-icon.png`;
  const canonical = `${SITE_URL}/indoor/${encodeURIComponent(venueId)}`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Jogo" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:image" content="${escapeHtml(image)}" />
<meta property="og:url" content="${canonical}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(image)}" />
<link rel="icon" href="/jogo-app-icon.png" />
</head>
<body>
  <h1>${escapeHtml(name)}</h1>
  <p>${escapeHtml(description)}</p>
  <p><a href="${canonical}">Open on Jogo</a></p>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // Not cached: the CDN keys on the URL, not the user agent (see crew-page.js).
      'cache-control': 'private, no-store',
      vary: 'User-Agent',
    },
  });
}
