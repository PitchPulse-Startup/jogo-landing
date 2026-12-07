// src/indoor/VenuePreview.jsx — the indoor's page as players will see it in
// the app once approved, drawn live from the web application form
// (src/IndoorApply.jsx). Mirrors jogo-APP screens/venue/VenuePageScreen.js
// (player view, no games yet): 400pt hero fading into ink, VERIFIED ON JOGO,
// logo crest + Anton name with their links as small icons after "Indoor",
// Follow + bell, a status + address card with Go that drops down ABOUT (bio,
// hours, map), then JOIN A
// GAME, Rent a field and UPDATES. Change the page there, change it here.
//
// `focus` ('hero' | 'about' | 'hours' | 'map') scrolls that part into view and
// rings it, so the owner sees where what they're typing lands.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft, CheckCircle2, Plus, Bell, CalendarDays, Key, ChevronRight, ChevronDown, ChevronUp,
  Clock, Navigation, Instagram, Globe, Building2, ImagePlus,
} from 'lucide-react';
import { DISPLAY } from '../App.jsx';
import { hoursLines, openStatus } from './applyKit';
import { withFee } from './actions';

const chipTop = (d) => {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - t) / 864e5);
  return diff === 0 ? 'TODAY' : diff === 1 ? 'TMRW' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
};
const timeOf = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '').replace(' ', '').toLowerCase();
const lenOf = (g) => {
  const m = Math.round((g.end - g.start) / 60000);
  return m % 60 ? `${(m / 60).toFixed(1)} hrs` : `${m / 60} hr${m === 60 ? '' : 's'}`;
};
const priceLabel = (c) => `$${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
const ago = (d) => {
  const s = Math.max(0, (Date.now() - d) / 1000);
  return s < 60 ? 'now' : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
};

const INK = '#0B0D10';
const MUTED = '#5B6270';
const FAINT = '#9AA0AB';
const SOFT = '#F2F3F5';
const EDGE = '#E6E8EC';
const KIT = '#0E7A43';
const MINT = '#4ADE80';
const HERO_H = 400;

/** A saved venue doc → the preview's props (the portal shows a page that isn't live yet). */
export const previewFromVenue = (v) => ({
  name: v.name, bio: v.bio, address: v.address, city: v.city || '', location: v.location, hours: v.hours,
  fieldCount: v.fieldCount, instagram: v.instagram, tiktok: v.tiktok, website: v.website,
  bannerSrc: v.bannerUrl, logoSrc: v.logoUrl, photoSrcs: v.photos || [],
});

const toDate = (t) => (t instanceof Date ? t : t?.toDate ? t.toDate() : t ? new Date(t) : null);
/** A games doc → a SlotCard. Rentals' own games and cancelled ones stay off the page. */
export const previewFromGame = (g, isNew = false) => ({
  id: g.id,
  start: toDate(g.startDateTime),
  end: toDate(g.endDateTime) || toDate(g.startDateTime),
  maxPlayers: g.maxPlayers,
  booked: (g.players || []).reduce((n, p) => n + 1 + (Number(p?.guests) || 0), 0),
  priceCents: g.priceCents || 0,
  title: g.title,
  venueName: g.venueName,
  kotf: g.miniTournament?.format === 'winnerStays',
  teams: g.miniTournament ? `${g.miniTournament.teamCount} teams of ${g.miniTournament.teamSize}` : '',
  isNew,
});
/** A feedPosts doc → a PostCard. */
export const previewFromPost = (p, isNew = false) => ({
  id: p.id, text: p.content, mediaUrl: p.mediaUrl, mediaType: p.mediaType, poster: p.videoThumbnail, at: toDate(p.createdAt) || new Date(), isNew,
});

// TikTok isn't in lucide; a small mark in the same weight.
const TikTok = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.6 2.4 4.5 5 5" />
  </svg>
);

const Ring = ({ on, children, className = '', radius = 22 }) => (
  <div className={`relative ${className}`}>
    {children}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      style={{ opacity: on ? 1 : 0, borderRadius: radius, boxShadow: `inset 0 0 0 3px ${MINT}, inset 0 0 0 7px rgba(74,222,128,0.25)`, zIndex: 5 }}
    />
  </div>
);

// bare: no phone drawn around it; it fills its box (the full-screen preview on
// a phone, where the visitor's own phone is the frame).
// One game the way a player sees it (the app's SlotCard): time + length, the
// name, spots (amber when few), a fill bar, the player's price.
function SlotCard({ game: g }) {
  const max = g.maxPlayers || 10;
  const n = Math.min(max, g.booked || 0);
  const left = max - n;
  const full = left === 0;
  const low = !full && left <= 5;
  return (
    <div
      className="flex items-center gap-3.5 bg-white rounded-[20px] p-3.5 mb-2.5 transition-shadow"
      style={{ border: `1px solid ${g.isNew ? MINT : EDGE}`, boxShadow: g.isNew ? '0 0 0 3px rgba(74,222,128,0.25)' : 'none' }}
    >
      <div style={{ width: 74 }}>
        <div style={{ ...DISPLAY, color: INK, fontSize: 24, lineHeight: '32px', whiteSpace: 'nowrap' }}>{timeOf(g.start)}</div>
        <div style={{ color: MUTED, fontSize: 12, fontWeight: 700 }}>{lenOf(g)}</div>
      </div>
      <div className="flex-1 min-w-0">
        {g.title && g.title !== g.venueName ? <div className="truncate" style={{ color: INK, fontSize: 15, fontWeight: 800, marginBottom: 2 }}>{g.title}</div> : null}
        <div className="truncate" style={{ color: full ? FAINT : low ? '#B45309' : INK, fontSize: 13.5, fontWeight: 800 }}>
          {full ? 'Full · join the waitlist' : low ? `Only ${left} left` : `${left} spots open`}
        </div>
        {g.kotf ? <div style={{ color: MUTED, fontSize: 12.5, fontWeight: 600, marginTop: 1 }}>King of the field · {g.teams}</div> : null}
        <div className="mt-1.5 h-[5px] rounded-full overflow-hidden" style={{ background: '#EEF0F3' }}>
          <div className="h-full rounded-full" style={{ width: `${Math.round((n / max) * 100)}%`, background: full ? '#E5E7EB' : MINT }} />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <div style={{ ...DISPLAY, color: INK, fontSize: 20, lineHeight: '26px' }}>{g.priceCents ? priceLabel(withFee(g.priceCents)) : 'Free'}</div>
        <ChevronRight size={18} color={FAINT} />
      </div>
    </div>
  );
}

// One update the way followers see it on the page.
function PostCard({ post: p, venue }) {
  return (
    <div className="bg-white rounded-[20px] overflow-hidden" style={{ border: `1px solid ${p.isNew ? MINT : EDGE}`, boxShadow: p.isNew ? '0 0 0 3px rgba(74,222,128,0.25)' : 'none' }}>
      <div className="flex items-center gap-2.5 p-3.5 pb-2.5">
        <div className="w-9 h-9 rounded-[11px] overflow-hidden flex items-center justify-center shrink-0" style={{ background: KIT }}>
          {venue.logoSrc ? <img src={venue.logoSrc} alt="" className="w-full h-full object-cover" /> : <Building2 size={16} color="#FFFFFF" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate" style={{ color: INK, fontSize: 14.5, fontWeight: 800 }}>{venue.name || 'Your indoor'}</div>
          <div style={{ color: FAINT, fontSize: 12, fontWeight: 700 }}>
            <span style={{ color: KIT, letterSpacing: '0.1em' }}>INDOOR</span> · {p.at ? ago(p.at) : 'now'}
          </div>
        </div>
      </div>
      {p.text ? <p className="px-3.5 pb-3 whitespace-pre-wrap" style={{ color: INK, fontSize: 15, lineHeight: '22px', fontWeight: 500, overflowWrap: 'anywhere' }}>{p.text}</p> : null}
      {p.mediaUrl ? (
        p.mediaType === 'video'
          ? <video src={p.mediaUrl} poster={p.poster || undefined} muted playsInline loop autoPlay className="w-full max-h-[380px] object-cover bg-black" />
          : <img src={p.mediaUrl} alt="" className="w-full max-h-[380px] object-cover" />
      ) : null}
    </div>
  );
}

// games: [{ id, start: Date, end: Date, maxPlayers, booked, priceCents, title, kotf, isNew }]
//   (priceCents is the indoor's price; players see it with the fee, like the app)
// posts: [{ id, text, mediaUrl, mediaType, at: Date, isNew }]
export default function VenuePreview({ venue, focus, height = 760, ring = true, bare = false, games = [], posts = [] }) {
  const scroller = useRef(null);
  const parts = {
    hero: useRef(null), games: useRef(null), updates: useRef(null), about: useRef(null), hours: useRef(null), map: useRef(null),
  };
  const [pickedDay, setPickedDay] = useState(null);
  const [scrolled, setScrolled] = useState(false); // past the banner: the status bar gets a backing
  const days = useMemo(() => {
    const out = [];
    [...games].filter((g) => g.end > new Date()).sort((a, b) => a.start - b.start).forEach((g) => {
      const key = g.start.toDateString();
      const last = out[out.length - 1];
      if (last && last.key === key) last.games.push(g);
      else out.push({ key, date: g.start, games: [g] });
    });
    return out.slice(0, 21);
  }, [games]);
  // A draft game shows its own day; otherwise the one picked, else the soonest.
  const newDay = days.find((d) => d.games.some((g) => g.isNew));
  const shownDay = newDay || days.find((d) => d.key === pickedDay) || days[0];
  const [page, setPage] = useState(0);
  const [hoursOpen, setHoursOpen] = useState(false);
  // About drops down under the info line, like the app. Editing the bio,
  // hours or map opens it, so the owner sees where their text lands.
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutShown = aboutOpen || focus === 'about' || focus === 'hours' || focus === 'map';

  const gallery = [venue.bannerSrc, ...(venue.photoSrcs || [])].filter(Boolean);
  const current = gallery[Math.min(page, gallery.length - 1)] || null;
  useEffect(() => { if (page >= gallery.length) setPage(0); }, [gallery.length, page]);

  // A new photo shows itself right away.
  const lastCount = useRef(gallery.length);
  useEffect(() => {
    if (gallery.length > lastCount.current) setPage(gallery.length - 1);
    lastCount.current = gallery.length;
  }, [gallery.length]);

  useEffect(() => {
    if (focus === 'hours') setHoursOpen(true);
    const el = parts[focus]?.current;
    const box = scroller.current;
    if (!el || !box) return;
    const top = focus === 'hero' ? 0 : el.offsetTop - (bare ? 16 : 64);
    box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [focus, games.some((g) => g.isNew) && games.find((g) => g.isNew)?.start?.getTime(), posts.some((p) => p.isNew)]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = venue.name?.trim();
  const status = openStatus(venue.hours);
  const lines = hoursLines(venue.hours);
  const socials = [
    venue.instagram && { label: 'Instagram', I: Instagram },
    venue.tiktok && { label: 'TikTok', I: TikTok },
    venue.website && { label: 'Website', I: Globe },
  ].filter(Boolean);
  const loc = venue.location;

  const heroH = bare ? HERO_H : HERO_H + 50;
  const screen = (
        <div className={`relative overflow-hidden ${bare ? 'h-full w-full' : 'rounded-[46px]'}`} style={{ height: bare ? '100%' : height, background: SOFT }}>
          {!bare ? (
            <>
              {/* Status bar + island, over everything */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[50px] flex items-center justify-between px-8 text-white text-[14px] transition-colors duration-200" style={{ fontWeight: 700, background: scrolled ? INK : 'transparent' }}>
                <span>9:41</span>
                <span className="flex items-center gap-1.5">
                  <span className="flex items-end gap-[2px]">{[5, 7, 9, 11].map((h) => <span key={h} className="w-[3px] rounded-sm bg-white" style={{ height: h }} />)}</span>
                  <span className="ml-1 w-[22px] h-[11px] rounded-[3px] border border-white/80 p-[1.5px]"><span className="block h-full w-[70%] rounded-[1px] bg-white" /></span>
                </span>
              </div>
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-30 h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black" />
              {/* Back, glass, like the app */}
              <div className="pointer-events-none absolute left-4 top-[58px] z-20 w-10 h-10 rounded-full flex items-center justify-center transition-opacity" style={{ background: 'rgba(11,13,16,0.4)', border: '1px solid rgba(255,255,255,0.2)', opacity: scrolled ? 0 : 1 }}>
                <ChevronLeft size={22} color="#FFFFFF" />
              </div>
            </>
          ) : null}

          <div ref={scroller} onScroll={(e) => { const on = e.currentTarget.scrollTop > heroH - 60; if (on !== scrolled) setScrolled(on); }} className="vp-scroll h-full overflow-y-auto overflow-x-hidden" style={{ fontFamily: "'Barlow', system-ui, sans-serif" }}>
            {/* ── Hero ── */}
            <div ref={parts.hero}>
              <Ring on={ring && focus === 'hero'} radius={0}>
                <div
                  className="relative flex flex-col justify-end"
                  style={{ height: heroH, background: INK, cursor: gallery.length > 1 ? 'pointer' : 'default' }}
                  onClick={() => gallery.length > 1 && setPage((page + 1) % gallery.length)}
                  title={gallery.length > 1 ? 'Next photo' : undefined}
                >
                  {current ? (
                    <img src={current} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/35" style={{ paddingBottom: 150 }}>
                      <ImagePlus size={30} />
                      <span className="text-[13px] tracking-[0.14em] uppercase" style={{ fontWeight: 800 }}>Your banner photo</span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{ background: `linear-gradient(to bottom, rgba(11,13,16,0.45) 0%, rgba(11,13,16,0) 28%, rgba(11,13,16,0.55) 68%, ${INK} 100%)` }}
                  />
                  <div className="relative px-5 pb-[18px]">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-[5px] rounded-full px-2.5 py-[5px]" style={{ background: 'rgba(11,13,16,0.55)', border: '1px solid rgba(74,222,128,0.35)' }}>
                        <CheckCircle2 size={14} color={MINT} />
                        <span className="text-white text-[10.5px] tracking-[0.12em]" style={{ fontWeight: 800 }}>VERIFIED ON JOGO</span>
                      </span>
                      {gallery.length > 1 ? (
                        <span className="rounded-full px-2.5 py-[5px] text-white text-[10.5px] tracking-[0.12em]" style={{ background: 'rgba(11,13,16,0.55)', fontWeight: 800 }}>
                          {Math.min(page, gallery.length - 1) + 1} / {gallery.length}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3.5">
                      <div className="shrink-0 overflow-hidden flex items-center justify-center" style={{ width: 72, height: 72, borderRadius: 20, background: KIT, border: '3px solid #FFFFFF' }}>
                        {venue.logoSrc ? <img src={venue.logoSrc} alt="" className="h-full w-full object-cover" /> : <Building2 size={26} color="#FFFFFF" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          style={{ ...DISPLAY, fontSize: 34, lineHeight: '43px', color: name ? '#FFFFFF' : 'rgba(255,255,255,0.35)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' }}
                        >
                          {(name || 'Your indoor').toUpperCase()}
                        </div>
                        <div className="flex items-center gap-2.5" style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14.5, fontWeight: 700, marginTop: -2 }}>
                          <span className="truncate">{['Indoor', venue.followers ? `${venue.followers} follower${venue.followers === 1 ? '' : 's'}` : null].filter(Boolean).join(' · ')}</span>
                          {socials.map(({ label, I }) => <span key={label} className="shrink-0" title={label}><I size={15} /></span>)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Ring>
            </div>

            {/* ── The one action, on ink ── */}
            <div style={{ background: INK, padding: '4px 16px 44px' }}>
              <div className="flex gap-2.5">
                <div className="flex-1 mt-3.5 h-[50px] rounded-full bg-white flex items-center justify-center gap-1.5" style={{ color: INK, fontSize: 15.5, fontWeight: 800 }}>
                  <Plus size={18} strokeWidth={2.6} /> Follow
                </div>
                <div className="mt-3.5 w-[50px] h-[50px] rounded-full flex items-center justify-center" style={{ border: '1.5px solid rgba(255,255,255,0.35)' }}>
                  <Bell size={20} color="#FFFFFF" />
                </div>
              </div>
              {/* Open or closed and where, with Go; tap and About drops down,
                  like the app. Always shown here (placeholder text until the
                  owner fills in hours and an address). */}
              <div className={`mt-3 w-full flex items-center gap-3 py-3 pl-4 pr-3 ${aboutShown ? 'rounded-t-[16px]' : 'rounded-[16px]'}`} style={{ background: 'rgba(255,255,255,0.1)' }}>
                <button type="button" onClick={() => setAboutOpen(!aboutShown)} className="flex-1 min-w-0 text-left">
                  {status ? (
                    <span className="flex items-center gap-1.5 truncate" style={{ color: status.open ? MINT : '#FFFFFF', fontSize: 14, fontWeight: 800 }}>
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: status.open ? MINT : 'rgba(255,255,255,0.45)' }} />
                      {status.text}
                    </span>
                  ) : null}
                  <span className={`flex items-center gap-1 ${status ? 'mt-0.5' : ''}`} style={{ color: venue.address || status ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: 600 }}>
                    <span className="truncate">{venue.address ? [venue.address.split(',')[0], venue.city].filter(Boolean).join(', ') : status ? 'Your address' : 'Your hours and address'}</span>
                    <span className="shrink-0">{aboutShown ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</span>
                  </span>
                </button>
                {venue.address ? (
                  <span className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full" style={{ background: '#FFFFFF', color: INK, fontSize: 13.5, fontWeight: 800 }}>
                    <Navigation size={14} fill={INK} /> Go
                  </span>
                ) : null}
              </div>
              {aboutShown ? (
              <div className="bg-white rounded-b-[18px] overflow-hidden" style={{ border: `1px solid ${EDGE}`, borderTop: 'none' }}>
                <div ref={parts.about}>
                  <Ring on={ring && focus === 'about'} radius={0}>
                    <div className="p-[18px]">
                      {venue.bio?.trim() ? (
                        <p className="whitespace-pre-wrap" style={{ color: INK, fontSize: 16, lineHeight: '25px', fontWeight: 500, overflowWrap: 'anywhere' }}>{venue.bio.trim()}</p>
                      ) : (
                        <p style={{ color: FAINT, fontSize: 16, lineHeight: '25px', fontWeight: 500 }}>Turf, field sizes, parking, what to bring…</p>
                      )}
                    </div>
                  </Ring>
                </div>

                <div ref={parts.hours} style={{ borderTop: `1px solid ${EDGE}` }}>
                  <Ring on={ring && focus === 'hours'} radius={0}>
                    <button type="button" onClick={() => setHoursOpen(!hoursOpen)} className="w-full flex items-center gap-2.5 px-[18px] py-3.5 text-left">
                      <Clock size={18} color={status?.open ? KIT : status ? MUTED : FAINT} />
                      <span className="flex-1 truncate" style={{ color: status ? (status.open ? KIT : INK) : FAINT, fontSize: 15, fontWeight: 800 }}>
                        {status ? status.text : 'Your open hours'}
                      </span>
                      {lines.length ? (hoursOpen ? <ChevronUp size={17} color={FAINT} /> : <ChevronDown size={17} color={FAINT} />) : null}
                    </button>
                    {hoursOpen && lines.length ? (
                      <div className="px-[18px] pb-3.5 space-y-1.5">
                        {lines.map((l) => (
                          <div key={l.days} className="flex justify-between gap-3" style={{ color: INK, fontSize: 14, fontWeight: l.today ? 800 : 600 }}>
                            <span>{l.days}</span><span>{l.text}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </Ring>
                </div>

                <div ref={parts.map}>
                  <Ring on={ring && focus === 'map'} radius={0}>
                    {loc ? (
                      <div className="relative" style={{ height: 170 }}>
                        <iframe
                          title="Map"
                          src={`https://maps.google.com/maps?q=${loc.latitude},${loc.longitude}&z=15&output=embed`}
                          className="absolute inset-0 h-full w-full pointer-events-none"
                          style={{ border: 0 }}
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-center" style={{ height: 120, background: '#EEF1F4', color: FAINT, fontSize: 13, fontWeight: 800, letterSpacing: '0.12em' }}>
                        YOUR MAP PIN
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-4">
                      <div className="flex-1 min-w-0" style={{ color: venue.address ? MUTED : FAINT, fontSize: 13.5, lineHeight: '19px', fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {venue.address || 'Your address'}
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-white" style={{ background: INK, fontSize: 13.5, fontWeight: 800 }}>
                        <Navigation size={15} fill="#FFFFFF" /> Directions
                      </span>
                    </div>
                  </Ring>
                </div>
              </div>
              ) : null}
            </div>

            {/* ── Body ── */}
            <div style={{ background: SOFT, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -28, padding: '6px 16px 40px' }}>
              <div ref={parts.games}>
                <Ring on={ring && focus === 'games'} radius={22}>
                  <div style={{ ...DISPLAY, color: INK, fontSize: 24, lineHeight: '32px', margin: '24px 0 12px 4px' }}>JOIN A GAME</div>
                  {days.length ? (
                    <>
                      <div className="vp-scroll -mx-4 px-4 flex gap-2 overflow-x-auto mb-3">
                        {days.map((d) => {
                          const on = d.key === shownDay?.key;
                          return (
                            <button key={d.key} type="button" onClick={() => setPickedDay(d.key)} className="shrink-0 w-[76px] rounded-[18px] py-2.5 flex flex-col items-center" style={{ background: on ? INK : '#FFFFFF', border: `1px solid ${on ? INK : EDGE}` }}>
                              <span style={{ color: on ? MINT : MUTED, fontSize: 10.5, letterSpacing: '0.12em', fontWeight: 800 }}>{chipTop(d.date)}</span>
                              <span style={{ ...DISPLAY, color: on ? '#FFFFFF' : INK, fontSize: 26, lineHeight: '34px' }}>{d.date.getDate()}</span>
                              <span style={{ color: on ? 'rgba(255,255,255,0.6)' : FAINT, fontSize: 11, fontWeight: 700 }}>{d.games.length} game{d.games.length === 1 ? '' : 's'}</span>
                            </button>
                          );
                        })}
                      </div>
                      {shownDay.games.map((g) => <SlotCard key={g.id} game={g} />)}
                    </>
                  ) : (
                    <div className="bg-white rounded-[20px] p-6 flex flex-col items-center text-center gap-1" style={{ border: `1px solid ${EDGE}` }}>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center mb-1.5" style={{ background: '#E4F5EA' }}><CalendarDays size={22} color={KIT} /></div>
                      <div style={{ color: INK, fontSize: 16, fontWeight: 800 }}>New times drop soon</div>
                      <div style={{ color: MUTED, fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>Follow to hear the moment they post.</div>
                    </div>
                  )}
                </Ring>
              </div>

              <div className="mt-3.5 bg-white rounded-[20px] p-3.5 flex items-center gap-3" style={{ border: `1px solid ${EDGE}` }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: INK }}><Key size={19} color="#FFFFFF" /></div>
                <div className="flex-1">
                  <div style={{ color: INK, fontSize: 15.5, fontWeight: 800 }}>Rent a field</div>
                  <div style={{ color: MUTED, fontSize: 13, fontWeight: 600 }}>
                    {venue.fieldCount > 1 ? `${venue.fieldCount} fields · book one for your group` : 'Book a whole field for your group'}
                  </div>
                </div>
                <ChevronRight size={18} color={FAINT} />
              </div>


              {/* Updates after About, like the app: About is fixed facts,
                  Updates is a feed that keeps growing. */}
              {posts?.length ? (
                <div ref={parts.updates}>
                  <Ring on={ring && focus === 'updates'} radius={22}>
                    <div style={{ ...DISPLAY, color: INK, fontSize: 24, lineHeight: '32px', margin: '24px 0 12px 4px' }}>UPDATES</div>
                    <div className="space-y-3">
                      {posts.slice(0, 3).map((p) => <PostCard key={p.id} post={p} venue={venue} />)}
                    </div>
                  </Ring>
                </div>
              ) : null}
            </div>
          </div>
          {/* Home indicator */}
          {!bare ? <div className="pointer-events-none absolute bottom-2 left-1/2 z-30 h-[5px] w-[130px] -translate-x-1/2 rounded-full bg-black/80" /> : null}
        </div>
  );
  const css = <style>{'.vp-scroll { scrollbar-width: none; } .vp-scroll::-webkit-scrollbar { display: none; }'}</style>;
  if (bare) return <>{screen}{css}</>;
  return (
    <div className="relative mx-auto" style={{ width: 380 }}>
      {/* The phone */}
      <div className="rounded-[56px] bg-[#0B0D10] p-[10px] shadow-[0_40px_80px_-30px_rgba(11,13,16,0.55)] ring-1 ring-white/15">
        {screen}
      </div>
      {css}
    </div>
  );
}

/**
 * The page full screen on a phone: a slim bar to get back, then the page
 * edge to edge, the way it'll look in the app.
 */
export function FullPreview({ venue, onClose, label = 'Preview · what players see', games = [], posts = [], focus = 'hero' }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0B0D10]" role="dialog" aria-label="Preview of your page">
      <div className="shrink-0 h-14 px-4 flex items-center justify-between gap-3 border-b border-white/10">
        <span className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] uppercase text-white/60 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] shrink-0" /> {label}
        </span>
        <button type="button" onClick={onClose} className="shrink-0 h-9 px-4 rounded-full bg-white text-[#0B0D10] text-sm font-extrabold">Done</button>
      </div>
      <div className="flex-1 min-h-0">
        <VenuePreview venue={venue} focus={focus} ring={false} bare games={games} posts={posts} />
      </div>
    </div>
  );
}
