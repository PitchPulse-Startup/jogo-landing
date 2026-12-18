// api/item-page.js — the public page for a Marketplace listing:
// jogous.io/item/:listingId (vercel.json rewrite, before the SPA catch-all).
//
// Shared from the app (ListingDetailScreen → "Share link"). Anyone can look,
// signed in or not; messaging the seller needs the app and an account, so
// the page's one action is "Message seller on Jogo".
//
// Server-rendered for every visitor, bots and people alike: there's nothing
// interactive to run here (no sign-in, no Firestore writes), so unlike
// crew-page.js it never hands off to the React app. Link-preview crawlers
// (iMessage, WhatsApp, Instagram…) get the item's own photo, price and title.
//
// Data: marketplacePreviews/{listingId}, the public copy the app's
// onMarketplacePreviewSync Cloud Function keeps (photos, title, price, city,
// seller's first name — never their location or account ids). It reads as
// 403 while the Marketplace is switched off, and 404 once the listing is
// deleted; both show "no longer available".
import { fetchPublicDoc, escapeHtml } from './_firestoreRest.js';
import { APPLE_LOGO_SVG, PLAY_LOGO_SVG, APP_STORE_URL, PLAY_STORE_URL, SITE_URL } from './_shareStyles.js';

export const config = { runtime: 'edge' };

const CATEGORY = {
  cleats: 'Cleats', jerseys: 'Jerseys & Kits', balls: 'Balls', goalkeeper: 'Goalkeeper',
  training: 'Training Gear', protection: 'Shin Guards', bags: 'Bags & Accessories', other: 'Other',
};
const CONDITION = { new: 'New', like_new: 'Like new', good: 'Good', fair: 'Fair' };
const price = (p) => (!p ? 'Free' : `$${Number(p).toLocaleString('en-US')}`);

export default async function handler(request) {
  const url = new URL(request.url);
  const listingId = url.searchParams.get('listingId') || '';
  // Same HTML for everyone (it's CDN-cached by URL); Android visitors get
  // the Google Play links swapped in by the script at the bottom.

  const result = await fetchPublicDoc('marketplacePreviews', listingId);
  const item = result.status === 'ok' ? result.data : null;
  const canonicalUrl = `${SITE_URL}/item/${encodeURIComponent(listingId)}`;

  const photos = (item?.photos || []).filter((u) => typeof u === 'string' && u.startsWith('https://'));
  const sold = item?.status === 'sold';
  const details = item ? [
    item.condition && CONDITION[item.condition],
    item.size ? `Size ${item.size}` : null,
    CATEGORY[item.category] || null,
  ].filter(Boolean) : [];

  const pageTitle = item ? `${item.title} · ${price(item.price)} · Jogo Marketplace` : 'Jogo Marketplace';
  const ogTitle = item ? `${price(item.price)} · ${item.title}` : 'Jogo Marketplace';
  const ogDescription = item
    ? `${sold ? 'Sold · ' : ''}${[details[0], item.areaLabel].filter(Boolean).join(' · ')}${details[0] || item.areaLabel ? ' — ' : ''}soccer gear on Jogo Marketplace`
    : 'Buy and sell soccer gear with players near you on Jogo.';
  const ogImage = photos[0] || `${SITE_URL}/jogo-app-icon.png`;

  const gallery = photos.length ? `
    <div class="gallery" id="gallery">
      ${photos.map((u, i) => `<img src="${escapeHtml(u)}" alt="${i === 0 ? escapeHtml(item.title) : ''}" ${i ? 'loading="lazy"' : ''} />`).join('')}
    </div>
    ${photos.length > 1 ? `<div class="count" id="count">1 / ${photos.length}</div>` : ''}
    ${sold ? '<div class="sold">SOLD</div>' : ''}
  ` : `<div class="gallery empty">⚽${sold ? '<div class="sold">SOLD</div>' : ''}</div>`;

  const body = item ? `
    <div class="media">${gallery}</div>
    <section class="info">
      <div class="price">${escapeHtml(price(item.price))}${sold ? ' <span class="sold-pill">Sold</span>' : ''}</div>
      <h1 class="title">${escapeHtml(item.title)}</h1>
      ${details.length ? `<div class="chips">${details.map((d) => `<span class="chip">${escapeHtml(d)}</span>`).join('')}</div>` : ''}
      ${item.areaLabel ? `<div class="area"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>${escapeHtml(item.areaLabel)}</div>` : ''}
      ${item.description ? `<h2 class="label">Description</h2><p class="desc">${escapeHtml(item.description)}</p>` : ''}
      <div class="seller">
        ${item.sellerPhoto ? `<img src="${escapeHtml(item.sellerPhoto)}" alt="" class="avatar" />` : `<div class="avatar avatar-empty">${escapeHtml((item.sellerFirstName || '?')[0].toUpperCase())}</div>`}
        <div>
          <div class="seller-name">${escapeHtml(item.sellerFirstName || 'A Jogo player')}</div>
          <div class="seller-sub">Selling on Jogo Marketplace</div>
        </div>
      </div>
      <p class="safety">Meet in a public place, check the item before you pay, and never send money in advance. Jogo doesn't handle payments.</p>
    </section>
  ` : `
    <section class="gone">
      <div class="gone-icon">⚽</div>
      <h1 class="title">This item is no longer available</h1>
      <p class="desc">It may have been removed by the seller. Find more soccer gear from players near you on Jogo.</p>
    </section>
  `;

  const cta = item && !sold
    ? { label: `Message ${escapeHtml(item.sellerFirstName || 'the seller')} on Jogo`, hint: 'Free account. Chat with the seller in the app.', hintAndroid: 'Opens the Jogo app, or Google Play if you don\'t have it yet.' }
    : { label: 'Browse gear on Jogo', hint: 'Buy and sell soccer gear with players near you.', hintAndroid: 'Buy and sell soccer gear with players near you.' };
  // jogo://item/{id}: the app opens this listing (utils/deepLinks.js); a
  // sold or deleted one just opens the app.
  const appPath = item && !sold ? `item/${encodeURIComponent(listingId)}` : '';
  const appLink = `jogo://${appPath}`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeHtml(ogDescription)}" />
<meta name="robots" content="noindex" />
<link rel="canonical" href="${canonicalUrl}" />
<meta property="og:type" content="product" />
<meta property="og:site_name" content="Jogo Marketplace" />
<meta property="og:title" content="${escapeHtml(ogTitle)}" />
<meta property="og:description" content="${escapeHtml(ogDescription)}" />
<meta property="og:image" content="${escapeHtml(ogImage)}" />
<meta property="og:url" content="${canonicalUrl}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
<meta name="twitter:description" content="${escapeHtml(ogDescription)}" />
<meta name="twitter:image" content="${escapeHtml(ogImage)}" />
<meta name="apple-itunes-app" content="app-id=6760919244, app-argument=${canonicalUrl}" />
<link rel="icon" href="/jogo-app-icon.png" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #F4F5F7; color: #111114; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  .top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: rgba(255,255,255,0.86); backdrop-filter: saturate(180%) blur(16px); -webkit-backdrop-filter: saturate(180%) blur(16px); border-bottom: 1px solid #ECEDF0; }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit; }
  .brand img { width: 32px; height: 32px; border-radius: 9px; }
  .brand b { font-size: 15px; font-weight: 900; letter-spacing: -0.01em; }
  .brand span { display: block; font-size: 10px; font-weight: 800; letter-spacing: 0.18em; color: #16A34A; }
  .get { font-size: 14px; font-weight: 700; color: #fff; background: #111114; padding: 8px 14px; border-radius: 999px; text-decoration: none; }
  .page { max-width: 560px; margin: 0 auto; padding-bottom: 140px; }
  .media { position: relative; background: #fff; }
  .gallery { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; aspect-ratio: 1 / 1; background: #EEF0F2; }
  .gallery::-webkit-scrollbar { display: none; }
  .gallery img { flex: 0 0 100%; width: 100%; height: 100%; object-fit: cover; scroll-snap-align: center; }
  .gallery.empty { align-items: center; justify-content: center; font-size: 72px; position: relative; }
  .count { position: absolute; right: 12px; bottom: 12px; font-size: 12px; font-weight: 700; color: #fff; background: rgba(17,17,20,0.6); padding: 4px 9px; border-radius: 999px; }
  .sold { position: absolute; left: 12px; top: 12px; font-size: 13px; font-weight: 900; letter-spacing: 0.08em; color: #fff; background: #111114; padding: 6px 11px; border-radius: 8px; }
  .info { background: #fff; padding: 18px 18px 22px; margin-bottom: 10px; }
  .price { font-size: 30px; font-weight: 900; letter-spacing: -0.02em; display: flex; align-items: center; gap: 10px; }
  .sold-pill { font-size: 12px; font-weight: 800; background: #111114; color: #fff; padding: 4px 9px; border-radius: 999px; }
  .title { font-size: 20px; font-weight: 700; line-height: 1.3; margin: 4px 0 12px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .chip { font-size: 13px; font-weight: 600; background: #F2F3F5; padding: 6px 11px; border-radius: 999px; }
  .area { display: flex; align-items: center; gap: 6px; color: #6B7079; font-size: 14px; margin-bottom: 4px; }
  .label { font-size: 13px; font-weight: 800; color: #9A9FA8; text-transform: uppercase; letter-spacing: 0.06em; margin: 20px 0 6px; }
  .desc { font-size: 15px; line-height: 1.55; color: #2A2D33; margin: 0; white-space: pre-wrap; word-wrap: break-word; }
  .seller { display: flex; align-items: center; gap: 12px; margin-top: 22px; padding-top: 18px; border-top: 1px solid #ECEDF0; }
  .avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .avatar-empty { display: flex; align-items: center; justify-content: center; background: #E8F5EC; color: #16A34A; font-weight: 800; font-size: 18px; }
  .seller-name { font-size: 16px; font-weight: 800; }
  .seller-sub { font-size: 13px; color: #6B7079; margin-top: 1px; }
  .safety { font-size: 12.5px; line-height: 1.5; color: #9A9FA8; margin: 18px 0 0; }
  .gone { background: #fff; text-align: center; padding: 64px 28px; }
  .gone-icon { font-size: 54px; margin-bottom: 14px; }
  .bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 5; padding: 12px 16px calc(14px + env(safe-area-inset-bottom)); background: rgba(255,255,255,0.92); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-top: 1px solid #ECEDF0; }
  .bar-in { max-width: 528px; margin: 0 auto; }
  .cta { display: flex; align-items: center; justify-content: center; gap: 9px; height: 52px; border-radius: 16px; background: #16A34A; color: #fff; font-size: 16px; font-weight: 800; text-decoration: none; }
  .cta svg { width: 20px; height: 20px; }
  .hint { text-align: center; font-size: 12px; color: #6B7079; margin: 8px 0 0; }
  .hint a { color: #16A34A; font-weight: 700; text-decoration: none; }
</style>
</head>
<body>
  <header class="top">
    <a class="brand" href="${SITE_URL}"><img src="${SITE_URL}/jogo-app-icon.png" alt="" /><div><b>Jogo</b><span>MARKETPLACE</span></div></a>
    <a class="get store" href="${APP_STORE_URL}">Get the app</a>
  </header>
  <main class="page">${body}</main>
  <div class="bar"><div class="bar-in">
    <a class="cta store" href="${APP_STORE_URL}"><span id="logo">${APPLE_LOGO_SVG}</span>${cta.label}</a>
    <p class="hint" id="hint">${cta.hint} <a href="${appLink}">Have Jogo? Open the app</a></p>
  </div></div>
  <script>
    // The main button opens Jogo when it's installed, else its store page.
    // Android: an intent link does exactly that (falls back to Google Play by
    // itself). iPhone: Safari can't tell whether an app is installed, so the
    // button goes to the App Store and "Have Jogo? Open the app" (and Safari's
    // own Open banner) open it — once the app's universal links ship, a
    // shared link opens the app before this page ever shows.
    if (/android/i.test(navigator.userAgent)) {
      document.querySelectorAll('.store').forEach(function (a) { a.href = ${JSON.stringify(PLAY_STORE_URL)}; });
      document.querySelector('.cta').href = ${JSON.stringify(`intent://${appPath}#Intent;scheme=jogo;package=com.chrisvarg2.newpitch;S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`)};
      document.getElementById('logo').innerHTML = ${JSON.stringify(PLAY_LOGO_SVG)};
      document.getElementById('hint').textContent = ${JSON.stringify(cta.hintAndroid)};
    }
  </script>
  ${photos.length > 1 ? `<script>
    (function () {
      var g = document.getElementById('gallery'), c = document.getElementById('count');
      g.addEventListener('scroll', function () { c.textContent = (Math.round(g.scrollLeft / g.clientWidth) + 1) + ' / ${photos.length}'; }, { passive: true });
    })();
  </script>` : ''}
</body>
</html>`;

  return new Response(html, {
    status: item ? 200 : 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // Short CDN cache: a sold / deleted item shows it within a minute.
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
