// src/Support.jsx — jogous.io/support. A support ticket: a topic, what's
// going on, and an email to reply to. Saves to `supportTickets`, which
// Jogo-admin reads at /admin/support (open / resolved, reply by email).
// Anyone can send, no sign-in; if they're signed in here we prefill their
// email and attach their account so the team can look them up.
// The app links here with ?from=wallet (starts on Payments) or ?from=settings
// (Profile > Help & legal, no topic picked yet).
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, LoaderCircle, Mail } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebase';
import { DISPLAY, useMatchdayFonts } from './App.jsx';
import jogoLogo from './assets/jogo-logo-2026.png';

const TOPICS = [
  { id: 'payments', label: 'Payments & payouts' },
  { id: 'account', label: 'My account' },
  { id: 'games', label: 'Games & events' },
  { id: 'crews', label: 'Crews' },
  { id: 'bug', label: 'Something broke' },
  { id: 'other', label: 'Something else' },
];
// Where in the app they came from -> the topic to start on ('' = let them pick).
const FROM = { wallet: 'payments', settings: '' };
const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v.trim());

export default function Support({ onBackToMain }) {
  useMatchdayFonts();
  const [params] = useSearchParams();
  const from = Object.prototype.hasOwnProperty.call(FROM, params.get('from')) ? params.get('from') : null;
  const [topic, setTopic] = useState(from ? FROM[from] : '');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [uid, setUid] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null); // short reference once sent

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUid(u?.uid || null);
    if (u?.email) setEmail((cur) => cur || u.email);
    if (u?.displayName) setName((cur) => cur || u.displayName);
  }), []);

  const canSend = !!topic && !!message.trim() && isEmail(email);
  const send = async (e) => {
    e.preventDefault();
    if (!canSend || busy) return;
    setBusy(true);
    setError('');
    try {
      const ref = await addDoc(collection(db, 'supportTickets'), {
        topic,
        message: message.trim(),
        email: email.trim(),
        name: name.trim() || null,
        from,
        uid,
        source: 'web',
        status: 'open',
        submittedAt: serverTimestamp(),
      });
      setTicket(ref.id.slice(0, 6).toUpperCase());
    } catch (err) {
      console.error('Error submitting support ticket:', err);
      setError("Couldn't send it. Check your connection and try again, or email us below.");
    } finally {
      setBusy(false);
    }
  };

  const label = 'block text-xs font-extrabold tracking-[0.14em] uppercase text-[#8A909B] mb-2';
  const field = 'w-full rounded-2xl bg-[#F2F3F5] px-4 text-[15px] font-semibold placeholder-[#A3A9B3] outline-none focus:ring-2 focus:ring-[#0E7A43]';

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#0B0D10]">
      <header className="max-w-xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToMain}
          className="w-10 h-10 rounded-full bg-white border border-[#E6E8EC] inline-flex items-center justify-center hover:bg-[#F2F3F5]"
          aria-label="Back to Jogo"
        >
          <ArrowLeft size={18} />
        </button>
        <img src={jogoLogo} alt="Jogo" className="h-6 w-auto" />
        <span className="w-10" />
      </header>

      <main className="max-w-xl mx-auto px-4 sm:px-6 pt-10 pb-20">
        {ticket ? (
          <div className="bg-white rounded-3xl border border-[#E6E8EC] px-6 py-12 text-center">
            <span className="w-14 h-14 rounded-full bg-[#0E7A43] text-white inline-flex items-center justify-center"><Check size={28} /></span>
            <h1 style={DISPLAY} className="text-3xl sm:text-4xl leading-[1.3] mt-4">WE GOT IT</h1>
            <p className="text-[#5B6270] font-semibold mt-1">
              Ticket <span className="text-[#0B0D10] font-extrabold">#{ticket}</span>. The Jogo team will reply to {email.trim()}.
            </p>
            <p className="text-[#8A909B] text-sm font-semibold mt-2">Mention the ticket number if you follow up.</p>
            <button type="button" onClick={onBackToMain} className="mt-6 h-11 px-6 rounded-full bg-[#0B0D10] text-white font-extrabold">Back to Jogo</button>
          </div>
        ) : (
          <>
            <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#0E7A43]">Support</p>
            <h1 style={DISPLAY} className="text-4xl sm:text-5xl leading-[1.3] mt-1">HOW CAN WE HELP?</h1>
            <p className="text-[#5B6270] font-semibold mt-1">Open a ticket and it goes straight to the Jogo team.</p>

            <form onSubmit={send} className="mt-8 bg-white rounded-3xl border border-[#E6E8EC] p-5 sm:p-6">
              <p className={label}>What's it about?</p>
              <div className="grid grid-cols-2 gap-2">
                {TOPICS.map((t) => {
                  const on = topic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTopic(t.id)}
                      aria-pressed={on}
                      className={`rounded-2xl px-3 py-3 text-sm font-extrabold text-left border transition-colors ${on ? 'bg-[#0B0D10] border-[#0B0D10] text-white' : 'bg-[#F2F3F5] border-transparent hover:border-[#D5D9DF]'}`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <label htmlFor="sp-message" className={`${label} mt-6`}>What's going on?</label>
              <textarea
                id="sp-message"
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 4000))}
                rows={6}
                placeholder={topic === 'payments' ? 'Which game or payout, the amount, and what you expected to happen.' : 'Tell us what happened and what you expected.'}
                className={`${field} py-3 resize-y`}
              />

              <label htmlFor="sp-email" className={`${label} mt-5`}>Email <span className="normal-case tracking-normal font-semibold">(so we can reply)</span></label>
              <input id="sp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value.slice(0, 200))} placeholder="you@email.com" className={`${field} h-12`} />

              <label htmlFor="sp-name" className={`${label} mt-5`}>Name <span className="normal-case tracking-normal font-semibold">(optional)</span></label>
              <input id="sp-name" type="text" value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} placeholder="Your name on Jogo" className={`${field} h-12`} />

              {error ? <p className="text-sm font-semibold text-[#BE123C] mt-4">{error}</p> : null}

              <button
                type="submit"
                disabled={!canSend || busy}
                className="mt-6 w-full h-12 rounded-full bg-[#0B0D10] text-white font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {busy ? <LoaderCircle size={20} className="animate-spin" /> : 'Send ticket'}
              </button>
            </form>

            <a href="mailto:jogo.tech@outlook.com" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#5B6270] hover:text-[#0B0D10]">
              <Mail size={16} /> Or email jogo.tech@outlook.com
            </a>
          </>
        )}
      </main>
    </div>
  );
}
