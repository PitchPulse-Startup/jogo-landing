// src/WhatsNew.jsx — the 2.4 crew drop (jogous.io/whats-new). The previous
// drop (2.3, winter) lives at /whats-new/2.3 (src/WhatsNew23.jsx).
//
// Same release-drop layout as 2.3, in the homepage's Matchday language
// (Anton display caps, Barlow body, ink / green / gold, shared pieces from
// App.jsx): a hero with a live style switcher (one real crew, every look),
// the tracklist, then a chapter per track:
//   01 Crew styles      — a marquee of the same crew in each look
//   02 The crew page    — people first, the feed, founding members
//   03 Huddle           — the new Crews tab, drawn here in HTML (no capture yet)
//   04 Share your crew  — the link and the in-chat crew card
// Screenshots are 640px webp copies in src/assets/release (crew-*.webp), from
// the Union County Pickup crew.
//
// Rules: copy only describes what the app really does.

import React from 'react';
import { motion, MotionConfig, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowDown, Check, Star, Link2, Send, MessageCircle, Heart, Search, Plus } from 'lucide-react';
import jogoLogoWhite from './assets/jogo-logo-2026-white.png';
import appIcon from './assets/jogo-app-icon.png';
import { EASE, DISPLAY, BODY, useMatchdayFonts, Reveal, Band, StoreRow, Phone } from './App.jsx';
import shotStreet from './assets/release/crew-street.webp';
import shotGrass from './assets/release/crew-grass.webp';
import shotFutsal from './assets/release/crew-futsal.webp';
import shotBeach from './assets/release/crew-beach.webp';
import shotClub from './assets/release/crew-club.webp';
import shotClassic from './assets/release/crew-classic.webp';
import shotJogoOG from './assets/release/crew-jogo-og.webp';
import shotPeople from './assets/release/crew-people.webp';
import shotPost from './assets/release/crew-post.webp';
import shotEdit from './assets/release/crew-edit.webp';

const VERSION = '2.4';
const PAPER = '#F3F1EA';
const INK = '#0B0D10';

// One crew, every look: the same Union County Pickup page, made over.
// The page never names the styles: it sells making a crew look like itself
// (banner, logo, colors, type), not picking from a menu. label is alt text only.
const LOOKS = [
  // accent: the swatch, the headline and the glow while this look is on
  // screen. Distinct, readable on black; inkTag: dark text on the sticker.
  { key: 'street', label: 'Street', src: shotStreet, accent: '#FFD400', inkTag: true },
  { key: 'grass', label: 'Grass', src: shotGrass, accent: '#38BDF8', inkTag: true },
  { key: 'futsal', label: 'Futsal', src: shotFutsal, accent: '#3B82F6' },
  { key: 'beach', label: 'Beach', src: shotBeach, accent: '#14B8A6', inkTag: true },
  { key: 'jogo-og', label: 'Jogo OG', src: shotJogoOG, accent: '#30D158', inkTag: true },
  { key: 'club', label: 'Club', src: shotClub, accent: '#F43F5E' },
  { key: 'classic', label: 'Classic', src: shotClassic, accent: '#FFFFFF', inkTag: true },
];

const TRACKS = [
  { n: '01', href: '#styles', title: 'Your look', sub: 'Make it unmistakably yours' },
  { n: '02', href: '#crew-page', title: 'The crew page', sub: 'Built around your people' },
  { n: '03', href: '#huddle', title: 'Huddle', sub: 'Every crew, one feed' },
  { n: '04', href: '#share', title: 'Share your crew', sub: 'One link. They’re in.' },
];

function Kicker({ children, className = '', color = 'text-[#16A34A]' }) {
  return <div className={`text-[11px] sm:text-xs font-extrabold tracking-[0.24em] uppercase ${color} ${className}`}>{children}</div>;
}

// The chapter opener: a huge outlined track number and the chapter name.
function Chapter({ n, label, dark = false, onGold = false }) {
  const stroke = onGold ? 'rgba(11,13,16,0.85)' : dark ? 'rgba(255,255,255,0.22)' : 'rgba(11,13,16,0.18)';
  return (
    <div className="flex items-end gap-4 sm:gap-6">
      <span aria-hidden="true" style={{ ...DISPLAY, WebkitTextStroke: `2px ${stroke}`, color: 'transparent' }} className="text-[5.5rem] sm:text-[9rem] leading-[0.85] select-none">
        {n}
      </span>
      <Kicker className="pb-2 sm:pb-4" color={onGold ? 'text-[#0B0D10]' : dark ? 'text-[#4ADE80]' : 'text-[#0E7A43]'}>
        Track {n} · {label}
      </Kicker>
    </div>
  );
}

function Line({ children, dark = false, onGold = false }) {
  const tone = onGold ? 'text-[#0B0D10]/80 font-semibold' : dark ? 'text-white/75' : 'text-[#374151]';
  const tick = onGold ? 'text-[#0B0D10]' : dark ? 'text-[#4ADE80]' : 'text-[#16A34A]';
  return (
    <li className={`flex items-start gap-3 text-[15px] sm:text-base leading-relaxed ${tone}`}>
      <Check size={18} strokeWidth={3} className={`mt-0.5 flex-shrink-0 ${tick}`} />
      <span>{children}</span>
    </li>
  );
}

// ── Hero: the style switcher ───────────────────────────────────────────────
// Cycles through the looks; tapping a chip picks one and pauses the cycle.
function useLookCycle(count, reduce) {
  const [i, setI] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => {
    if (reduce || held) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % count), 2600);
    return () => clearInterval(t);
  }, [count, reduce, held]);
  React.useEffect(() => {
    if (!held) return undefined;
    const t = setTimeout(() => setHeld(false), 9000);
    return () => clearTimeout(t);
  }, [held, i]);
  return [i, (n) => { setI(n); setHeld(true); }];
}

function StyleSwitcher({ index, onPick }) {
  const look = LOOKS[index];
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-[68%] max-w-[300px]">
        <div className="rounded-[13%/6%] p-[2.6%] bg-[#111111] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
          <div className="relative rounded-[11%/5%] overflow-hidden bg-[#EDEEF1]" style={{ aspectRatio: '864 / 1939' }}>
            <AnimatePresence initial={false}>
              <motion.img
                key={look.key}
                src={look.src}
                alt="The Union County Pickup crew page, in one of its looks"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </AnimatePresence>
          </div>
        </div>
        <motion.div
          key={`tag-${look.key}`}
          initial={{ opacity: 0, y: 8, rotate: 6 }}
          animate={{ opacity: 1, y: 0, rotate: 6 }}
          transition={{ duration: 0.4 }}
          style={{ background: look.accent }}
          className="absolute -right-6 sm:-right-10 top-[22%] rounded-xl px-3.5 py-1.5 shadow-xl"
        >
          <span style={DISPLAY} className={`uppercase text-lg sm:text-xl tracking-wide ${look.inkTag ? 'text-[#0B0D10]' : 'text-white'}`}>Made by you</span>
        </motion.div>
      </div>
      {/* Color swatches, no names: tap one and the crew remixes. */}
      <div className="flex items-center justify-center gap-3 mt-8" role="tablist" aria-label="Crew looks">
        {LOOKS.map((l, n) => (
          <button
            key={l.key}
            type="button"
            role="tab"
            aria-selected={n === index}
            aria-label={`Show look ${n + 1}`}
            onClick={() => onPick(n)}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-all duration-300 ${n === index ? 'ring-[3px] ring-white ring-offset-[3px] ring-offset-[#0B0D10] scale-110' : 'ring-1 ring-white/25 hover:scale-105 opacity-80 hover:opacity-100'}`}
            style={{ background: l.accent }}
          />
        ))}
      </div>
      <div className="text-xs font-extrabold tracking-[0.2em] uppercase text-white/40 mt-4">Tap to remix the crew</div>
    </div>
  );
}

// ── 03: Huddle, drawn in HTML (same layout as the app's Crews tab) ──────────
const HUDDLE_CREWS = [
  { n: 'Union County', c: '#1D4ED8', unread: 3 },
  { n: 'Night FC', c: '#0B0D10' },
  { n: 'Jogo Crew', c: '#0E7A43' },
  { n: 'Sunday Lg', c: '#7A1F2B' },
];
function HuddleMock() {
  const crest = (c, t, size = 22) => (
    <span className="rounded-full flex items-center justify-center text-white flex-shrink-0" style={{ ...DISPLAY, background: c, width: size, height: size, fontSize: size * 0.42 }}>{t}</span>
  );
  return (
    <div className="w-[292px] max-w-full rounded-[40px] p-[7px] bg-[#111111] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.75)] ring-1 ring-white/10">
      <div className="rounded-[34px] overflow-hidden bg-white text-[#0B0D10] h-[600px] relative">
        <div className="px-4 pt-9 flex items-end justify-between">
          <div>
            <div style={DISPLAY} className="text-[26px] leading-[1.1]">HUDDLE</div>
            <div className="text-[11px] font-semibold text-[#6B7280]">Good evening, Chris</div>
          </div>
          <div className="flex gap-1.5 pb-1">
            <span className="w-7 h-7 rounded-full bg-[#F3F4F6] flex items-center justify-center"><Search size={13} /></span>
            <span className="w-7 h-7 rounded-full bg-[#0B0D10] text-white flex items-center justify-center"><Plus size={15} /></span>
          </div>
        </div>
        <div className="flex gap-3 px-4 pt-3">
          {HUDDLE_CREWS.map((c) => (
            <div key={c.n} className="flex flex-col items-center gap-1 w-[48px] relative">
              <span className={`rounded-full p-[2px] ${c.unread ? 'border-[2.5px] border-[#16A34A]' : 'border border-[#E5E7EB]'}`}>
                {crest(c.c, c.n.charAt(0), 38)}
              </span>
              {c.unread ? <span className="absolute -top-0.5 right-0 min-w-[16px] h-4 rounded-full bg-[#16A34A] text-white text-[9px] font-extrabold border-2 border-white flex items-center justify-center">{c.unread}</span> : null}
              <span className={`text-[9px] truncate w-full text-center ${c.unread ? 'font-extrabold' : 'font-semibold text-[#6B7280]'}`}>{c.n}</span>
            </div>
          ))}
        </div>
        <div className="px-4 mt-4 text-[11px] font-extrabold">Up next</div>
        <div className="mx-3 mt-1.5 flex rounded-2xl border border-[#E5E7EB] overflow-hidden">
          <div className="w-[56px] bg-[#F0FDF4] border-r border-[#BBF7D0] flex flex-col items-center justify-center py-2">
            <span className="text-[8.5px] font-extrabold tracking-wider text-[#15803D]">TUE</span>
            <span style={DISPLAY} className="text-[24px] leading-[1.1]">9</span>
            <span className="text-[9px] font-extrabold text-[#15803D]">7:30 PM</span>
          </div>
          <div className="flex-1 p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-extrabold text-[#6B7280]">{crest('#1D4ED8', 'U', 12)}Union County</div>
            <div className="text-[12px] font-extrabold mt-0.5">Tuesday pickup</div>
            <div className="h-1 rounded bg-[#F3F4F6] mt-1.5"><div className="h-1 rounded bg-[#16A34A] w-[85%]" /></div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[9px] font-bold text-[#6B7280]">19 going · 2 spots left</span>
              <span className="text-[9px] font-extrabold bg-[#F0FDF4] text-[#15803D] rounded-full px-2 py-1">✓ You&apos;re in</span>
            </div>
          </div>
        </div>
        <div className="px-4 mt-4 text-[11px] font-extrabold">Today</div>
        <div className="flex gap-2.5 px-4 py-2.5 border-b border-[#F1F2F4]">
          {crest('#1D4ED8', 'U', 30)}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1"><span className="text-[11px] font-extrabold">Union County</span><span className="text-[10px] text-[#9CA3AF]">2m</span><span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#16A34A]" /></div>
            <div className="text-[11px] leading-snug"><b>Marco:</b> who&apos;s bringing the pinnies tonight?</div>
            <span className="inline-flex items-center gap-1 mt-1.5 text-[9.5px] font-extrabold text-white bg-[#16A34A] rounded-full px-2.5 py-1"><MessageCircle size={10} /> 3 new · Catch up</span>
          </div>
        </div>
        <div className="flex gap-2.5 px-4 py-2.5 border-b border-[#F1F2F4]">
          <span className="relative flex-shrink-0">
            <span className="w-[30px] h-[30px] rounded-full bg-[#FCE7F3] text-[#9D174D] text-[12px] font-extrabold flex items-center justify-center">J</span>
            <span className="absolute -right-1 -bottom-1 ring-2 ring-white rounded-full">{crest('#1D4ED8', 'U', 14)}</span>
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1"><span className="text-[11px] font-extrabold">Jogo_chris</span><span className="text-[10px] text-[#9CA3AF] truncate">in Union County · 3h</span></div>
            <div className="text-[11px] leading-snug">A little throwback to early 2026 ⚽</div>
            <img src={shotPost} alt="" className="mt-1.5 w-full h-[118px] object-cover object-[50%_28%] rounded-xl" />
            <div className="flex gap-3 mt-1.5 text-[10px] font-bold text-[#6B7280]"><span className="flex items-center gap-1"><Heart size={11} /> 2</span><span className="flex items-center gap-1"><MessageCircle size={11} /> 1</span></div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-2.5">
          <span className="w-[30px] h-[30px] rounded-full bg-[#DCFCE7] flex items-center justify-center text-[14px]">👋</span>
          <div className="flex-1 min-w-0 text-[11px] leading-snug"><b>Jess</b> joined <b>Union County</b><div className="text-[9.5px] text-[#6B7280]">1h · Make them feel at home</div></div>
          <span className="text-[9.5px] font-extrabold border border-[#E5E7EB] rounded-full px-2.5 py-1">Say hi</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </div>
    </div>
  );
}

// ── 04: the crew card a friend gets in a chat ──────────────────────────────
function ChatCardMock() {
  return (
    <div className="w-full max-w-[360px]">
      <div className="ml-auto w-fit max-w-[85%] bg-[#16A34A] text-white text-[15px] font-semibold rounded-[22px] rounded-br-md px-4 py-2.5">
        Tuesdays at Memorial. You&apos;re in?
      </div>
      <div className="mt-2 ml-auto w-[88%] bg-white rounded-[22px] overflow-hidden shadow-[0_30px_60px_-20px_rgba(11,13,16,0.45)] ring-1 ring-black/5">
        <div className="relative h-[150px]">
          {/* The crew's banner: the night-game photo from the post capture. */}
          <img src={shotPost} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 30%' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white" />
        </div>
        <div className="px-4 pb-4 -mt-2 relative">
          <div style={DISPLAY} className="uppercase text-[1.6rem] leading-none text-[#12355B]">Union County Pickup</div>
          <div className="text-[13px] font-bold text-[#6B7280] mt-1.5">149 members · Union County, NJ</div>
          <div className="mt-3.5 h-11 rounded-xl bg-[#0B0D10] text-white text-[15px] font-extrabold flex items-center justify-center gap-2">
            Join crew <ArrowRight size={16} />
          </div>
        </div>
      </div>
      <div className="ml-auto w-fit text-[11px] font-bold text-[#0B0D10]/50 mt-1.5 mr-2">Sent · Jogo</div>
    </div>
  );
}

export default function WhatsNew() {
  useMatchdayFonts();
  const reduce = useReducedMotion();
  const [look, pickLook] = useLookCycle(LOOKS.length, reduce);
  React.useEffect(() => {
    window.scrollTo(0, 0);
    const previous = document.title;
    document.title = `Jogo ${VERSION}: the crew drop`;
    return () => { document.title = previous; };
  }, []);
  const accent = LOOKS[look].accent;

  return (
    <MotionConfig reducedMotion="user">
      <div style={BODY} className="min-h-screen bg-[#0B0D10] text-white antialiased overflow-x-hidden scroll-smooth">
        <style>{`
          @keyframes wn-marquee { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
          .wn-marquee { animation: wn-marquee 48s linear infinite; }
          .wn-marquee:hover { animation-play-state: paused; }
          .wn-anchor { scroll-margin-top: 16px; }
          @media (prefers-reduced-motion: reduce) {
            .wn-marquee { animation: none; }
            .wn-marquee-wrap { overflow-x: auto; }
          }
          ::selection { background: rgba(74,222,128,0.35); }
        `}</style>

        {/* ── HERO ───────────────────────────────────────────────────── */}
        <header className="relative overflow-hidden">
          {/* The glow takes the color of whichever look is on screen. */}
          <div
            className="absolute inset-0 pointer-events-none transition-[background] duration-700"
            style={{ background: `radial-gradient(55% 55% at 78% 45%, ${accent}38, transparent 70%), radial-gradient(40% 40% at 10% 0%, rgba(22,163,74,0.16), transparent 70%)` }}
          />
          <nav className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between">
            <a href="/" aria-label="Jogo"><img src={jogoLogoWhite} alt="Jogo" className="h-[22px] w-auto" /></a>
            <a href="#get" className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] bg-white text-[#0B0D10] rounded-full px-4 py-2 hover:bg-white/90 transition-colors">
              Get {VERSION}
            </a>
          </nav>

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-20 sm:pb-28 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-14 lg:gap-6 items-center">
            <div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-3 mb-6">
                <span style={DISPLAY} className="bg-[#16A34A] text-white text-sm px-2.5 py-0.5 rounded-md tracking-wide">DROP {VERSION}</span>
                <Kicker color="text-white/55">The crew drop</Kicker>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.05, ease: EASE }}
                style={DISPLAY}
                className="uppercase text-[3.6rem] leading-[0.96] sm:text-[6rem] lg:text-[5.2rem] xl:text-[6rem]"
              >
                Your crew.<br />
                <span style={{ color: accent }} className="transition-colors duration-700">Your look.</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="text-white/65 text-lg sm:text-xl mt-6 max-w-lg leading-relaxed"
              >
                The biggest crew update yet. Make your crew look like no one else&apos;s, get a page
                built around your people, and meet Huddle: everything your crews are up to, in one tab.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.28 }}>
                <StoreRow invert className="mt-9" />
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: EASE }}>
              <StyleSwitcher index={look} onPick={pickLook} />
            </motion.div>
          </div>
        </header>

        <main>
          {/* ── TRACKLIST ────────────────────────────────────────────── */}
          <section style={{ background: PAPER }} className="text-[#0B0D10] px-5 sm:px-8 py-16 sm:py-24">
            <div className="max-w-6xl mx-auto">
              <Reveal className="flex items-end justify-between gap-6 flex-wrap mb-8 sm:mb-12">
                <h2 style={DISPLAY} className="uppercase text-[2.6rem] leading-none sm:text-7xl">In this drop</h2>
                <Kicker color="text-[#0E7A43]">Jogo {VERSION} · iPhone &amp; Android</Kicker>
              </Reveal>
              <ol className="border-t-2 border-[#0B0D10]">
                {TRACKS.map((t, i) => (
                  <Reveal key={t.n} delay={i * 0.05}>
                    <li>
                      <a href={t.href} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-8 py-5 sm:py-7 border-b border-[#0B0D10]/15 hover:bg-[#0B0D10]/[0.03] transition-colors">
                        <span style={DISPLAY} className="text-3xl sm:text-5xl text-[#0E7A43] w-12 sm:w-20">{t.n}</span>
                        <span>
                          <span style={DISPLAY} className="block uppercase text-2xl sm:text-5xl leading-none group-hover:text-[#0E7A43] transition-colors">{t.title}</span>
                          <span className="block text-sm sm:text-base text-[#6B7280] font-semibold mt-1.5">{t.sub}</span>
                        </span>
                        <ArrowDown size={22} className="text-[#0B0D10]/40 group-hover:text-[#0E7A43] group-hover:translate-y-1 transition-all" />
                      </a>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>

          {/* ── 01 CREW STYLES ───────────────────────────────────────── */}
          <section id="styles" className="wn-anchor relative overflow-hidden py-20 sm:py-32">
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(50% 40% at 15% 10%, rgba(74,222,128,0.10), transparent 70%)' }} />
            <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
              <Reveal>
                <Chapter n="01" label="Your look" dark />
                <h2 style={DISPLAY} className="uppercase text-[2.45rem] min-[400px]:text-[2.8rem] leading-[1.02] sm:text-7xl lg:text-8xl mt-6 max-w-4xl">
                  Make it<br /><span className="text-[#4ADE80]">unmistakably yours.</span>
                </h2>
                <p className="text-white/60 text-lg sm:text-xl mt-6 max-w-2xl leading-relaxed">
                  Your banner. Your logo. Your colors. Your type. Mix them however feels like your
                  crew, and remix it whenever you want.
                </p>
              </Reveal>
            </div>

            {/* The same crew in every look, rolling past. */}
            <div className="wn-marquee-wrap relative mt-14 sm:mt-20" aria-label="One crew page, made over again and again">
              <div className="wn-marquee flex w-max gap-6 sm:gap-10 px-3">
                {[...LOOKS, ...LOOKS].map((l, i) => (
                  <div key={`${l.key}-${i}`} className="w-[190px] sm:w-[230px] flex-shrink-0" aria-hidden={i >= LOOKS.length}>
                    <Phone src={l.src} alt={i < LOOKS.length ? 'The same crew page, made over with its own look' : ''} className={i % 2 ? 'rotate-2' : '-rotate-2'} />
                  </div>
                ))}
              </div>
            </div>

            <div className="relative max-w-6xl mx-auto px-5 sm:px-8 mt-16 sm:mt-24 grid lg:grid-cols-[minmax(0,1fr)_260px] gap-12 items-center">
              <Reveal>
                <Kicker color="text-white/45" className="mb-6">Make it yours</Kicker>
                <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-4">
                  <Line dark>Your banner photo and logo, with your crew name in the style&apos;s own type.</Line>
                  <Line dark>Pick your two kit colors. Buttons, rings and highlights follow them.</Line>
                  <Line dark>Instagram, TikTok, YouTube, X or your site, as buttons on your crew page.</Line>
                  <Line dark>Starting a crew? A live preview of the page fills in as you build it.</Line>
                  <Line dark>Dark or light, loud or clean: start anywhere, then make it yours.</Line>
                  <Line dark>Change any of it anytime from Edit crew.</Line>
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="flex justify-center">
                <Phone src={shotEdit} alt="Edit crew: kit colors, court accent and social links" className="w-[60%] max-w-[240px] lg:w-full rotate-3" />
              </Reveal>
            </div>
          </section>

          {/* ── 02 THE CREW PAGE ─────────────────────────────────────── */}
          <section id="crew-page" className="wn-anchor relative overflow-hidden px-5 sm:px-8 py-20 sm:py-32" style={{ background: PAPER }}>
            <div className="relative max-w-6xl mx-auto text-[#0B0D10]">
              <Reveal>
                <Chapter n="02" label="The crew page" />
                <h2 style={DISPLAY} className="uppercase text-[2.45rem] min-[400px]:text-[2.8rem] leading-[1.02] sm:text-7xl lg:text-8xl mt-6">
                  Built around<br /><span className="text-[#0E7A43]">your people.</span>
                </h2>
                <p className="text-[#4B5563] text-lg sm:text-xl mt-6 max-w-2xl leading-relaxed">
                  Open a crew and you see who&apos;s in first: faces, friends, the next game and what the
                  crew&apos;s been posting.
                </p>
              </Reveal>

              <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-14 lg:gap-16 items-center mt-12 sm:mt-16">
                <Reveal className="relative flex justify-center items-start">
                  <Phone src={shotPeople} alt="Crew page: next game, crew feed, and the members grid with Owner and Founder badges" className="w-[48%] max-w-[250px] -rotate-6 relative z-10" />
                  <Phone src={shotPost} alt="A crew post open full screen with likes and a comment" className="w-[44%] max-w-[230px] -ml-[8%] mt-16 rotate-6" />
                </Reveal>

                <Reveal delay={0.1}>
                  {/* Founding members, as a badge card */}
                  <div className="bg-[#0B0D10] text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
                    <Band className="w-[38%] h-[260%] -top-[80%] -right-[16%]" color="#E8A400" opacity={0.18} />
                    <div className="relative">
                      <div className="flex items-center gap-3">
                        <span className="w-11 h-11 rounded-full bg-[#E8A400] flex items-center justify-center"><Star size={20} className="text-white" fill="white" /></span>
                        <Kicker color="text-[#F5C542]">Founding members</Kicker>
                      </div>
                      <div style={DISPLAY} className="uppercase text-[2.1rem] sm:text-5xl leading-[1.05] mt-5">The first 10<br />keep the star.</div>
                      <p className="text-white/65 text-[15px] leading-relaxed mt-4 max-w-md">
                        The first ten players to join a crew are its founding members, with a gold star
                        next to their name in that crew. For good.
                      </p>
                      <div className="flex gap-1.5 mt-6" aria-label="4 of 10 founding spots taken">
                        {Array.from({ length: 10 }, (_, i) => (
                          <span key={i} className={`h-2 flex-1 rounded-full ${i < 4 ? 'bg-[#E8A400]' : 'bg-white/15'}`} />
                        ))}
                      </div>
                      <div className="text-xs font-extrabold text-white/50 mt-2 tracking-wide">4 OF 10 · 6 SPOTS LEFT</div>
                    </div>
                  </div>

                  <ul className="space-y-3 mt-9">
                    <Line>Faces first: who&apos;s in the crew, and which of your friends are already here.</Line>
                    <Line>The next crew game right at the top, with who&apos;s going and spots left.</Line>
                    <Line>A crew feed with photos at full size. Open any post for likes and comments.</Line>
                    <Line>Crew chat, one tap away. The page and the conversation, in one place.</Line>
                  </ul>
                </Reveal>
              </div>
            </div>
          </section>

          {/* ── 03 HUDDLE ────────────────────────────────────────────── */}
          <section id="huddle" className="wn-anchor relative overflow-hidden px-5 sm:px-8 py-20 sm:py-32" style={{ background: 'linear-gradient(180deg, #06210F 0%, #0B0D10 100%)' }}>
            <div aria-hidden="true" style={{ ...DISPLAY, WebkitTextStroke: '2px rgba(74,222,128,0.07)', color: 'transparent' }} className="absolute -left-[3vw] top-[8%] text-[26vw] leading-none select-none pointer-events-none hidden lg:block">
              HUDDLE
            </div>
            <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-14 lg:gap-12 items-center">
              <Reveal>
                <Chapter n="03" label="Huddle" dark />
                <h2 style={DISPLAY} className="uppercase text-[2.45rem] min-[400px]:text-[2.8rem] leading-[1.02] sm:text-7xl lg:text-8xl mt-6">
                  Every crew.<br /><span className="text-[#4ADE80]">One feed.</span>
                </h2>
                <p className="text-white/60 text-lg sm:text-xl mt-6 max-w-xl leading-relaxed">
                  The Crews tab is now Huddle: the first thing you see is your people, not a schedule.
                  What&apos;s new across all your crews, newest first.
                </p>
                <ul className="space-y-3 mt-9 max-w-xl">
                  <Line dark>Your crews along the top. A green ring means there&apos;s something new.</Line>
                  <Line dark>Your next game as a ticket: when, where, and how many are in.</Line>
                  <Line dark>The latest from every crew chat, ready to catch up or reply.</Line>
                  <Line dark>Posts from all your crews in one place, photos at full size.</Line>
                  <Line dark>Someone new joined? Say hi in one tap.</Line>
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="flex justify-center">
                <div className="-rotate-2"><HuddleMock /></div>
              </Reveal>
            </div>
          </section>

          {/* ── 04 SHARE YOUR CREW ───────────────────────────────────── */}
          <section id="share" className="wn-anchor relative overflow-hidden bg-[#F5C542] text-[#0B0D10] px-5 sm:px-8 py-20 sm:py-32">
            <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-14 lg:gap-12 items-center">
              <Reveal>
                <Chapter n="04" label="Share your crew" onGold />
                <h2 style={DISPLAY} className="uppercase text-[3.2rem] leading-[0.98] sm:text-8xl lg:text-[7rem] mt-6">
                  One link.<br />They&apos;re in.
                </h2>
                <p className="text-[#0B0D10]/75 text-lg sm:text-xl mt-6 max-w-lg leading-relaxed font-semibold">
                  Building a crew is about getting people in. Now every invite shows your crew the way
                  it really looks.
                </p>
                <div className="mt-8 inline-flex items-center gap-3 bg-[#0B0D10] text-white rounded-2xl pl-2 pr-5 py-2">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><Link2 size={17} /></span>
                  <span className="text-[15px] font-semibold">jogous.io/crew/…</span>
                  <span className="text-[15px] font-extrabold text-[#F5C542]">Copy</span>
                </div>
                <ul className="space-y-3 mt-9 max-w-lg">
                  <Line onGold>Share a link: friends join right from the browser, no app needed.</Line>
                  <Line onGold>Send your crew into any crew chat or DM as a card, in its own look.</Line>
                  <Line onGold>Private crew? Friends join straight from the card.</Line>
                  <Line onGold>Or send it by Messages, WhatsApp or anywhere else.</Line>
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="flex justify-center">
                <div className="relative w-full flex justify-center">
                  <div className="absolute -top-6 left-[8%] rotate-[-8deg] bg-[#0B0D10] text-white rounded-xl px-3.5 py-1.5 shadow-xl z-10 flex items-center gap-2">
                    <Send size={15} className="text-[#F5C542]" />
                    <span style={DISPLAY} className="uppercase text-lg tracking-wide">Send in Jogo</span>
                  </div>
                  <ChatCardMock />
                </div>
              </Reveal>
            </div>
          </section>

          {/* ── GET IT ───────────────────────────────────────────────── */}
          <section id="get" className="wn-anchor relative overflow-hidden px-5 sm:px-8 py-24 sm:py-36">
            <Band className="w-[34vw] max-w-[480px] h-[200%] -top-[50%] right-[-16vw] sm:right-[-6vw]" opacity={0.85} />
            <Reveal className="relative max-w-6xl mx-auto">
              <img src={appIcon} alt="" className="w-14 h-14 rounded-2xl mb-8" />
              <Kicker color="text-white/50" className="mb-4">Jogo {VERSION} · Free on iPhone &amp; Android</Kicker>
              <h2 style={DISPLAY} className="uppercase text-[3.6rem] leading-[0.98] sm:text-8xl lg:text-9xl">
                Update.<br /><span className="text-[#16A34A]">Bring the crew.</span>
              </h2>
              <StoreRow invert className="mt-10" />
              <div className="flex flex-wrap gap-x-8 gap-y-3 mt-8">
                <a href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-white/55 hover:text-white transition-colors">
                  New to Jogo? See how it works <ArrowRight size={14} />
                </a>
                <a href="/whats-new/2.3" className="inline-flex items-center gap-1.5 text-sm font-bold text-white/55 hover:text-white transition-colors">
                  Previous drop: 2.3, the winter drop <ArrowRight size={14} />
                </a>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className="border-t border-white/10 px-5 sm:px-8 py-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
            <span>© {new Date().getFullYear()} Jogo · Made in New Jersey</span>
            <nav className="flex items-center gap-4">
              <a href="/policy" className="hover:text-white">Privacy</a>
              <a href="/terms" className="hover:text-white">Terms</a>
              <a href="/support" className="hover:text-white">Support</a>
              <a href="mailto:jogo.tech@outlook.com" className="hover:text-white">Contact</a>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
