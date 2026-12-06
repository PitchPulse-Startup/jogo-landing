// src/IndoorPage.jsx — an indoor's public page: jogous.io/indoor/:venueId.
//
// The same page players see in the app (src/indoor/VenuePreview.jsx in live
// mode, which mirrors jogo-APP screens/venue/VenuePageScreen.js), so an
// indoor can share one link in its bio or a group chat. Upcoming games open
// their invite page (/invite/:gameId), where anyone can join or pay with no
// app. Follow and field rentals live in the app, so they go to the store.
//
// Link previews (iMessage, WhatsApp, Instagram…) come from api/indoor-page.js,
// which serves crawlers static HTML with this indoor's banner and name.
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import VenuePreview, { previewFromVenue, previewFromGame } from './indoor/VenuePreview.jsx';
import { APP_URL } from './appLinks';
import jogoLogo from './assets/jogo-logo-2026.png';

const INK = '#0B0D10';
const MINT = '#4ADE80';

export default function IndoorPage() {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading' });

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
        // Same set the app's page lists (services/venues listVenueGames),
        // minus a rental's own game and private games: those aren't open to join.
        const gs = await getDocs(query(collection(db, 'games'), where('venueId', '==', venueId)));
        const cutoff = Date.now() - 2 * 3600e3;
        const games = gs.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((g) => g.status !== 'cancelled' && !g.rentalId && !g.isPrivate)
          .filter((g) => (g.startDateTime?.toMillis?.() ?? 0) >= cutoff)
          .map((g) => previewFromGame(g));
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

  const openApp = () => { window.location.href = APP_URL; };

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: INK }}>
      {/* Slim top bar: who's behind this page, and the app */}
      <div className="shrink-0 h-14 px-4 flex items-center justify-between gap-3 bg-white">
        <a href="/" className="flex items-center" aria-label="Jogo home">
          <img src={jogoLogo} alt="Jogo" className="h-6 w-auto" />
        </a>
        <a
          href={APP_URL}
          className="h-9 px-4 rounded-full flex items-center text-sm"
          style={{ background: INK, color: '#FFFFFF', fontWeight: 800 }}
        >
          Get the app
        </a>
      </div>

      <div className="flex-1 min-h-0 w-full max-w-[480px] mx-auto">
        {state.status === 'ok' ? (
          <VenuePreview
            venue={previewFromVenue(state.venue)}
            games={state.games}
            bare
            ring={false}
            live
            onGame={(g) => navigate(`/invite/${g.id}`)}
            onApp={openApp}
          />
        ) : state.status === 'loading' ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-8 gap-3">
            <div className="text-white text-xl" style={{ fontWeight: 800 }}>This indoor isn't on Jogo right now</div>
            <div className="text-white/60 text-[15px]" style={{ fontWeight: 600 }}>Find pickups and indoor games near you in the app.</div>
            <a href={APP_URL} className="mt-2 h-11 px-6 rounded-full flex items-center" style={{ background: MINT, color: INK, fontWeight: 800 }}>Get Jogo</a>
          </div>
        )}
      </div>
    </div>
  );
}
