// src/IndoorPage.jsx — an indoor's public page: jogous.io/indoor/:venueId.
//
// Drawn like the app's indoor page today (jogo-APP
// screens/venue/VenuePageScreen.js, player view): the photo melting into a
// white page, the logo and the name in Anton with their links as small icons
// after "Indoor", Follow + bell, a status + address card with Go for
// directions (on a phone, tap: About drops down), UPCOMING GAMES as one
// big dark NEXT UP card plus a LATER list, Rent a field. ABOUT (bio,
// hours, map, Directions) is the drop-down on a phone and the sidebar on a
// laptop. Change that page, change this one.
//
// On a phone it's one column like the app; on a laptop the games and the
// About card sit side by side under a full-width banner.
//
// Games open their invite page (/invite/:gameId), where anyone can join or
// pay with no app. Follow, the bell and rentals live in the app, so they go
// to the store. Link previews come from api/indoor-page.js.
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import {
  Bell, Building2, ChevronDown, ChevronRight, ChevronUp, Clock, Globe, Instagram, Key, Navigation, CalendarDays,
} from 'lucide-react';
import { db } from './firebase';
import { DISPLAY } from './App.jsx';
import { APP_URL } from './appLinks';
import { withFee } from './indoor/actions';
import { hoursLines, openStatus } from './indoor/applyKit';
import jogoLogo from './assets/jogo-logo-2026.png';

const INK = '#0B0D10';
const MINT = '#4ADE80';
const KIT = '#0E7A43';
const MUTED = '#5B6270';
const FAINT = '#9AA0AB';
const SOFT = '#F2F3F5';
const EDGE = '#E6E8EC';
const AMBER = '#B45309';
const FIRST_LATER = 5;

const toDate = (t) => (t instanceof Date ? t : t?.toDate ? t.toDate() : t ? new Date(t) : null);
const attendees = (g) => (g.players || []).reduce((n, p) => n + 1 + (Number(p?.guests) || 0), 0);
const timeOf = (d) => (d ? d.toLocaleTimeString('en-US', d.getMinutes() ? { hour: 'numeric', minute: '2-digit' } : { hour: 'numeric' }) : '');
const money = (c) => `$${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
// What a player pays (the indoor's price plus the Jogo fee), like the app.
const priceOf = (g) => (g.priceCents > 0 ? withFee(g.priceCents) : 0);
const lengthOf = (g) => {
  const st = toDate(g.startDateTime);
  const en = toDate(g.endDateTime);
  if (!st || !en) return null;
  const m = Math.round((en - st) / 60000);
  const h = Math.floor(m / 60);
  return [h ? `${h} hr${h === 1 ? '' : 's'}` : null, m % 60 ? `${m % 60} min` : null].filter(Boolean).join(' ');
};
const whatOf = (g) => (g.title && g.title !== g.venueName ? g.title : g.miniTournament?.format === 'winnerStays' ? 'King of the field' : 'Pickup');
const spotsOf = (g) => {
  const max = g.maxPlayers || 10;
  const left = Math.max(0, max - attendees(g));
  if (!left) return { text: 'Full', color: FAINT, left, max };
  return { text: left <= 3 ? `${left} left` : `${left} spots`, color: left <= 3 ? AMBER : KIT, left, max };
};
// "Elmwood Park, NJ" from "123 Main St, Elmwood Park, NJ 07407, USA" (same as the app).
const cityOf = (address) => {
  const parts = String(address || '').split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length < 3) return null;
  return `${parts[parts.length - 3].replace(/ Township$/, '')}, ${parts[parts.length - 2].split(' ')[0]}`;
};
const handle = (h) => String(h).trim().replace(/^@/, '');
const linkOf = (h, base) => (/^https?:\/\//i.test(String(h).trim()) ? String(h).trim() : `${base}${handle(h)}`);

// TikTok isn't in lucide.
const TikTok = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.6 2.4 4.5 5 5" />
  </svg>
);

function useFonts() {
  useEffect(() => {
    if (document.getElementById('jogo-programme-fonts')) return;
    const link = document.createElement('link');
    link.id = 'jogo-programme-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Barlow:wght@500;600;700;800&display=swap';
    document.head.appendChild(link);
  }, []);
}

// The next game: the indoor's photo, NEXT UP, the day in mint, the time huge,
// who's going, how full, the price and one big Join (the app's NextGameCard).
function NextGameCard({ game, photo, onOpen }) {
  const start = toDate(game.startDateTime);
  const n = attendees(game);
  const sp = spotsOf(game);
  const cents = priceOf(game);
  const faces = (game.players || []).filter((p) => p?.userId).slice(0, 3);
  const extra = n - faces.length;
  const pct = Math.min(100, Math.round((n / sp.max) * 100));
  return (
    <button type="button" onClick={onOpen} className="block w-full text-left rounded-[28px] overflow-hidden transition-transform hover:-translate-y-0.5" style={{ background: INK, boxShadow: '0 14px 32px -12px rgba(11,18,32,0.35)' }}>
      <div className="relative h-[170px] lg:h-[210px]" style={{ background: '#1B1F25' }}>
        {photo ? <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" /> : null}
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, rgba(11,13,16,0) 30%, ${INK})` }} />
        <span className="absolute top-3.5 left-3.5 rounded-full px-[11px] py-1.5 text-[12px]" style={{ background: MINT, color: INK, fontWeight: 800 }}>NEXT UP</span>
        <span className="absolute top-3.5 right-3.5 max-w-[60%] truncate rounded-full px-[11px] py-1.5 text-[12px] text-white" style={{ background: 'rgba(255,255,255,0.18)', fontWeight: 700 }}>
          {[whatOf(game), lengthOf(game)].filter(Boolean).join(' · ')}
        </span>
      </div>
      <div className="px-[22px] pb-[22px] -mt-1.5">
        <div style={{ color: MINT, fontSize: 14.5, fontWeight: 800 }}>
          {start ? start.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : ''}
        </div>
        <div className="text-white" style={{ ...DISPLAY, fontSize: 56, lineHeight: '68px' }}>{timeOf(start)}</div>
        <div className="flex items-center gap-2.5 mt-3.5">
          {faces.length ? (
            <div className="flex">
              {faces.map((p, i) => (
                <span key={p.userId} className="w-[30px] h-[30px] rounded-full overflow-hidden flex items-center justify-center text-white text-[11px]" style={{ border: `2px solid ${INK}`, background: '#3B82F6', marginLeft: i ? -9 : 0, fontWeight: 800 }}>
                  {p.photoURL || p.profileImage ? <img src={p.photoURL || p.profileImage} alt="" className="w-full h-full object-cover" /> : (p.displayName || '?').charAt(0).toUpperCase()}
                </span>
              ))}
              {extra > 0 ? <span className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-white text-[11px]" style={{ border: `2px solid ${INK}`, background: '#2A2F37', marginLeft: -9, fontWeight: 800 }}>+{extra}</span> : null}
            </div>
          ) : null}
          <span className="text-white text-[15px] truncate" style={{ fontWeight: 700 }}>{n ? `${n} of ${sp.max} going` : 'Be the first in'}</span>
          <span className="ml-auto text-[14px]" style={{ fontWeight: 800, color: sp.color === KIT ? MINT : sp.color === AMBER ? '#FBBF24' : 'rgba(255,255,255,0.5)' }}>{sp.text}</span>
        </div>
        <div className="h-1.5 rounded-full mt-3 overflow-hidden" style={{ background: 'rgba(255,255,255,0.14)' }}>
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: MINT }} />
        </div>
        <div className="flex items-center gap-3.5 mt-5">
          <div>
            <div className="text-white text-[26px] leading-[30px]" style={{ fontWeight: 800 }}>{cents ? money(cents) : 'Free'}</div>
            {cents ? <div className="text-[13px]" style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>per player</div> : null}
          </div>
          <span className="flex-1 h-[54px] rounded-[18px] flex items-center justify-center text-[17px]" style={{ background: MINT, color: INK, fontWeight: 800 }}>
            {sp.left ? 'Join game' : 'Join waitlist'}
          </span>
        </div>
      </div>
    </button>
  );
}

// Every later game: a date tile, the time and what it is, the price and spots.
function LaterRow({ game, onOpen }) {
  const start = toDate(game.startDateTime);
  const sp = spotsOf(game);
  const cents = priceOf(game);
  return (
    <button type="button" onClick={onOpen} className="w-full flex items-center gap-4 py-4 text-left hover:bg-[#FAFAFB] transition-colors" style={{ borderTop: '1px solid #EEF0F3' }}>
      <div className="w-[58px] h-16 rounded-[18px] flex flex-col items-center justify-center shrink-0" style={{ background: SOFT }}>
        <span className="text-[12px]" style={{ color: MUTED, fontWeight: 800 }}>{start ? start.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase() : ''}</span>
        <span style={{ ...DISPLAY, color: INK, fontSize: 26, lineHeight: '34px' }}>{start ? start.getDate() : ''}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="truncate text-[19px]" style={{ color: INK, fontWeight: 800 }}>{timeOf(start)}</div>
        <div className="truncate text-[14.5px] mt-0.5" style={{ color: MUTED, fontWeight: 600 }}>{[whatOf(game), lengthOf(game)].filter(Boolean).join(' · ')}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[18px]" style={{ color: INK, fontWeight: 800 }}>{cents ? money(cents) : 'Free'}</div>
        <div className="text-[13px] mt-0.5" style={{ color: sp.color, fontWeight: 800 }}>{sp.text}</div>
      </div>
    </button>
  );
}

// An indoor's links, shown as small icons after "Indoor" under the name.
const socialsOf = (venue) => [
  venue.instagram && { label: 'Instagram', I: Instagram, href: linkOf(venue.instagram, 'https://instagram.com/') },
  venue.tiktok && { label: 'TikTok', I: TikTok, href: linkOf(venue.tiktok, 'https://www.tiktok.com/@') },
  venue.website && { label: 'Website', I: Globe, href: linkOf(venue.website, 'https://') },
].filter(Boolean);

// drop: drawn as the drop-down under the info line (phones): no heading, the
// week's hours already open, flat top so it hangs off the line.
function About({ venue, drop = false }) {
  const [open, setOpen] = useState(drop);
  const status = openStatus(venue.hours);
  const lines = hoursLines(venue.hours);
  const loc = venue.location;
  const dest = loc ? `${loc.latitude},${loc.longitude}` : venue.address;
  if (!venue.bio && !venue.address && !lines.length) return null;
  return (
    <>
      {drop ? null : <h2 style={{ ...DISPLAY, color: INK, fontSize: 26, lineHeight: '34px' }} className="mt-8 mb-3 lg:mt-0">ABOUT</h2>}
      <div className={`bg-white overflow-hidden ${drop ? 'rounded-b-[20px]' : 'rounded-[20px]'}`} style={{ border: `1px solid ${EDGE}`, borderTop: drop ? 'none' : `1px solid ${EDGE}` }}>
        {venue.bio ? (
          <p className="p-[18px] whitespace-pre-wrap" style={{ color: INK, fontSize: 15.5, lineHeight: '23px', fontWeight: 500, overflowWrap: 'anywhere' }}>{venue.bio}</p>
        ) : null}
        {lines.length ? (
          <div style={{ borderTop: venue.bio ? `1px solid ${EDGE}` : 'none' }}>
            <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center gap-2.5 px-[18px] py-3.5 text-left">
              <Clock size={18} color={status?.open ? KIT : MUTED} />
              <span className="flex-1 truncate" style={{ color: status?.open ? KIT : INK, fontSize: 15, fontWeight: 800 }}>{status ? status.text : 'Hours'}</span>
              {open ? <ChevronUp size={17} color={FAINT} /> : <ChevronDown size={17} color={FAINT} />}
            </button>
            {open ? (
              <div className="px-[18px] pb-3.5 space-y-1.5">
                {lines.map((l) => (
                  <div key={l.days} className="flex justify-between gap-3" style={{ color: INK, fontSize: 14, fontWeight: l.today ? 800 : 600 }}>
                    <span>{l.days}</span><span>{l.text}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        {loc ? (
          <iframe
            title="Map"
            src={`https://maps.google.com/maps?q=${loc.latitude},${loc.longitude}&z=15&output=embed`}
            className="block w-full h-[190px] lg:h-[230px]"
            style={{ border: 0 }}
            loading="lazy"
          />
        ) : null}
        {venue.address ? (
          <div className="flex items-center gap-3 p-4">
            <div className="flex-1 min-w-0" style={{ color: MUTED, fontSize: 14, lineHeight: '19px', fontWeight: 600 }}>{venue.address}</div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`}
              target="_blank" rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-white"
              style={{ background: INK, fontSize: 13.5, fontWeight: 800 }}
            >
              <Navigation size={15} fill="#FFFFFF" /> Directions
            </a>
          </div>
        ) : null}
      </div>
    </>
  );
}

export default function IndoorPage() {
  useFonts();
  const { venueId } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading' });
  const [photo, setPhoto] = useState(0);
  const [allLater, setAllLater] = useState(false);
  // Phones: About drops down under the info line instead of sitting at the bottom.
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'venues', venueId));
        const v = snap.exists() ? { id: snap.id, ...snap.data() } : null;
        if (!v || v.status !== 'approved') {
          if (live) setState({ status: 'missing' });
          return;
        }
        // The app's list (services/venues listVenueGames), minus a rental's own
        // game and private games: those aren't open to join.
        const gs = await getDocs(query(collection(db, 'games'), where('venueId', '==', venueId)));
        const cutoff = Date.now() - 2 * 3600e3;
        const games = gs.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((g) => g.status !== 'cancelled' && !g.rentalId && !g.isPrivate)
          .filter((g) => (toDate(g.startDateTime)?.getTime() ?? 0) >= cutoff)
          .sort((a, b) => toDate(a.startDateTime) - toDate(b.startDateTime));
        if (live) setState({ status: 'ok', venue: v, games });
      } catch (e) {
        console.error('indoor page load failed:', e);
        if (live) setState({ status: 'missing' });
      }
    })();
    return () => { live = false; };
  }, [venueId]);

  useEffect(() => {
    if (state.status === 'ok') document.title = `${state.venue.name} · Indoor on Jogo`;
  }, [state]);

  const venue = state.venue;
  const gallery = useMemo(() => (venue ? [...new Set([venue.bannerUrl, ...(venue.photos || [])].filter((x) => typeof x === 'string' && x))] : []), [venue]);
  const goApp = () => { window.location.href = APP_URL; };
  const openGame = (g) => navigate(`/invite/${g.id}`);

  const topBar = (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b" style={{ borderColor: '#EEF0F3' }}>
      <div className="max-w-6xl mx-auto h-14 px-4 lg:px-8 flex items-center justify-between gap-3">
        <a href="/" aria-label="Jogo home"><img src={jogoLogo} alt="Jogo" className="h-6 w-auto" /></a>
        <a href={APP_URL} className="h-9 px-4 rounded-full flex items-center text-sm text-white" style={{ background: INK, fontWeight: 800 }}>Get the app</a>
      </div>
    </header>
  );

  if (state.status !== 'ok') {
    return (
      <div className="min-h-screen bg-white" style={{ fontFamily: "'Barlow', system-ui, sans-serif" }}>
        {topBar}
        {state.status === 'loading' ? (
          <div className="h-[70vh] flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-black/10 border-t-black animate-spin" /></div>
        ) : (
          <div className="h-[70vh] flex flex-col items-center justify-center text-center px-8 gap-3">
            <div className="text-xl" style={{ color: INK, fontWeight: 800 }}>This indoor isn't on Jogo right now</div>
            <div className="text-[15px]" style={{ color: MUTED, fontWeight: 600 }}>Find pickups and indoor games near you in the app.</div>
            <a href={APP_URL} className="mt-2 h-11 px-6 rounded-full flex items-center text-white" style={{ background: INK, fontWeight: 800 }}>Get Jogo</a>
          </div>
        )}
      </div>
    );
  }

  const { games } = state;
  const [featured, ...later] = games;
  const shownLater = allLater ? later : later.slice(0, FIRST_LATER);
  const status = openStatus(venue.hours);
  const city = cityOf(venue.address) || venue.city;
  const current = gallery[Math.min(photo, gallery.length - 1)] || null;
  const socials = socialsOf(venue);
  const iconBtn = 'w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors hover:bg-[#F2F3F5]';

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Barlow', system-ui, sans-serif", color: INK }}>
      {topBar}

      {/* ── Photos, melting into the white page, with the logo and name on them ── */}
      <section className="relative">
        <div
          className="relative h-[430px] lg:h-[520px] overflow-hidden"
          style={{ background: '#1B1F25', cursor: gallery.length > 1 ? 'pointer' : 'default' }}
          onClick={() => gallery.length > 1 && setPhoto((photo + 1) % gallery.length)}
          title={gallery.length > 1 ? 'Next photo' : undefined}
        >
          {current ? <img src={current} alt="" className="absolute inset-0 w-full h-full object-cover" /> : null}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(11,13,16,0.45) 0%, rgba(11,13,16,0) 25%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.8) 78%, #FFFFFF 100%)' }} />
          {gallery.length > 1 ? (
            <span className="absolute top-4 right-4 lg:right-8 rounded-full px-2.5 py-[5px] text-white text-[12px]" style={{ background: 'rgba(11,13,16,0.55)', fontWeight: 700 }}>
              {Math.min(photo, gallery.length - 1) + 1} / {gallery.length}
            </span>
          ) : null}
        </div>
        <div className="absolute inset-x-0 bottom-0">
          <div className="max-w-6xl mx-auto px-5 lg:px-8 pb-1.5 flex items-end gap-3.5 lg:gap-5">
            <div className="shrink-0 w-[72px] h-[72px] lg:w-[104px] lg:h-[104px] rounded-[20px] lg:rounded-[28px] overflow-hidden flex items-center justify-center" style={{ background: KIT, border: '3px solid #FFFFFF', boxShadow: '0 6px 14px rgba(11,18,32,0.18)' }}>
              {venue.logoUrl ? <img src={venue.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 size={28} color="#FFFFFF" />}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-[44px] leading-[54px] lg:text-[68px] lg:leading-[84px]" style={{ ...DISPLAY, color: INK, overflowWrap: 'anywhere' }}>
                {(venue.name || '').toUpperCase()}
              </h1>
              <div className="flex items-center gap-3 text-[15px] lg:text-[17px]" style={{ color: MUTED, fontWeight: 600 }}>
                <span className="truncate">Indoor</span>
                {/* Their links: small and quiet, right after "Indoor". */}
                {socials.map(({ label, I, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="shrink-0 hover:text-[#0B0D10] transition-colors" style={{ color: MUTED }}>
                    <I size={17} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Follow, bell, their links, directions ── */}
      <div className="max-w-6xl mx-auto px-5 lg:px-8 mt-4 flex items-center gap-2.5">
        <button type="button" onClick={goApp} className="flex-1 lg:flex-none lg:w-56 h-11 rounded-full text-white text-[15.5px]" style={{ background: INK, fontWeight: 800 }}>Follow</button>
        <button type="button" onClick={goApp} className={iconBtn} style={{ border: '1.5px solid #DDE0E5' }} aria-label="Notify me about new games">
          <Bell size={19} color={INK} />
        </button>
      </div>

      {/* ── Open or closed and where, with Go for directions. On a phone,
           tap the card and About drops down right here; on a laptop About
           is in the sidebar. ── */}
      {status || venue.address || venue.bio ? (
        <div className="max-w-6xl mx-auto px-5 lg:px-8 mt-3.5">
          <div className={`w-full lg:w-[420px] flex items-center gap-3 py-3 pl-4 pr-3 ${aboutOpen ? 'rounded-t-[16px] lg:rounded-[16px]' : 'rounded-[16px]'}`} style={{ background: SOFT }}>
            <button type="button" onClick={() => setAboutOpen(!aboutOpen)} aria-expanded={aboutOpen} className="flex-1 min-w-0 text-left lg:pointer-events-none">
              {status ? (
                <span className="flex items-center gap-1.5 truncate" style={{ color: status.open ? KIT : INK, fontSize: 14.5, fontWeight: 800 }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: status.open ? KIT : '#9CA3AF' }} />
                  {status.text}
                </span>
              ) : null}
              <span className={`flex items-center gap-1 ${status ? 'mt-0.5' : ''}`} style={{ color: MUTED, fontSize: 13.5, fontWeight: 600 }}>
                <span className="truncate">{venue.address ? [venue.address.split(',')[0], city].filter(Boolean).join(', ') : `About ${venue.name || 'this indoor'}`}</span>
                <span className="lg:hidden shrink-0">{aboutOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</span>
              </span>
            </button>
            {venue.address || venue.location ? (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.location ? `${venue.location.latitude},${venue.location.longitude}` : venue.address)}`} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-white hover:opacity-90" style={{ background: INK, fontSize: 14, fontWeight: 800 }} aria-label="Directions">
                <Navigation size={14} fill="#FFFFFF" /> Go
              </a>
            ) : null}
          </div>
          {aboutOpen ? <div className="lg:hidden"><About venue={venue} drop /></div> : null}
        </div>
      ) : null}

      {/* ── Body: one column on a phone; games | about on a laptop ── */}
      <main className="max-w-6xl mx-auto px-5 lg:px-8 pb-16 lg:grid lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mt-8 mb-3">
            <h2 style={{ ...DISPLAY, fontSize: 26, lineHeight: '34px' }}>UPCOMING GAMES</h2>
            {games.length ? <span className="text-[14px]" style={{ color: MUTED, fontWeight: 700 }}>{games.length} game{games.length === 1 ? '' : 's'}</span> : null}
          </div>
          {featured ? (
            <>
              <NextGameCard game={featured} photo={featured.field?.imageUrl || gallery[0]} onOpen={() => openGame(featured)} />
              {later.length ? (
                <>
                  <div className="mt-7 mb-1.5 text-[14px] tracking-[0.03em]" style={{ color: MUTED, fontWeight: 800 }}>LATER</div>
                  {shownLater.map((g) => <LaterRow key={g.id} game={g} onOpen={() => openGame(g)} />)}
                  {later.length > FIRST_LATER ? (
                    <button type="button" onClick={() => setAllLater(!allLater)} className="w-full mt-2 h-12 rounded-full text-[15px]" style={{ background: SOFT, fontWeight: 800 }}>
                      {allLater ? 'Show less' : `Show all ${later.length - FIRST_LATER} more`}
                    </button>
                  ) : null}
                </>
              ) : null}
            </>
          ) : (
            <div className="rounded-[20px] p-7 flex flex-col items-center text-center gap-1" style={{ border: `1px solid ${EDGE}` }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-1.5" style={{ background: '#E4F5EA' }}><CalendarDays size={22} color={KIT} /></div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>New times drop soon</div>
              <div style={{ color: MUTED, fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>Follow in the Jogo app to hear the moment they post.</div>
            </div>
          )}

          <h2 className="mt-8 mb-3" style={{ ...DISPLAY, fontSize: 26, lineHeight: '34px' }}>RENT A FIELD</h2>
          <button type="button" onClick={goApp} className="w-full flex items-center gap-3 p-4 rounded-[20px] text-left hover:bg-[#FAFAFB] transition-colors" style={{ border: `1px solid ${EDGE}` }}>
            <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: INK }}><Key size={20} color="#FFFFFF" /></span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px]" style={{ fontWeight: 700 }}>Book a whole field</span>
              <span className="block text-[14px]" style={{ color: MUTED, fontWeight: 600 }}>For your team or group · in the Jogo app</span>
            </span>
            <ChevronRight size={18} color={FAINT} />
          </button>
        </div>

        {/* Laptops only: on a phone About is the drop-down under the info line. */}
        <aside className="hidden lg:block lg:col-span-5 lg:pt-8">
          <div className="lg:sticky lg:top-20">
            <About venue={venue} />
          </div>
        </aside>
      </main>

      <footer className="pb-12 flex flex-col items-center gap-2">
        <img src={jogoLogo} alt="Jogo" className="h-5 w-auto opacity-80" />
        <span className="text-[11.5px] tracking-[0.2em]" style={{ color: FAINT, fontWeight: 800 }}>COMMUNITY · FUTBOL · CULTURE</span>
      </footer>
    </div>
  );
}
