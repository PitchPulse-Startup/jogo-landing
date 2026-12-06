// src/main.jsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import Blog from './Blog.jsx'
import Media from './Media.jsx'
import Policy from './Policy.jsx'
import Terms from './Terms.jsx'
import HostTerms from './HostTerms.jsx'
import Feedback from './Feedback.jsx'
import DeleteAccount from './DeleteAccount.jsx'
import Support from './Support.jsx'
import EmailVerified from './EmailVerified.jsx'
import AuthAction from './AuthAction.jsx'
import Invite from './Invite.jsx'
import Crew from './Crew.jsx'
import Event from './Event.jsx'
import WhatsNew from './WhatsNew.jsx'
import WhatsNew23 from './WhatsNew23.jsx'
import Indoors from './Indoors.jsx'
import IndoorPortal from './IndoorPortal.jsx'
import IndoorApply from './IndoorApply.jsx'
import IndoorPage from './IndoorPage.jsx'
import './index.css'

// --- ADD THESE TWO LINES ---
import faviconUrl from './assets/jogo-app-icon.png'
document.querySelector('link[rel="icon"]').setAttribute('href', faviconUrl)
// -------------------------

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/blog/:slug?" element={<Blog onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/media" element={<Media onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/policy" element={<Policy onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/terms" element={<Terms onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/host-terms" element={<HostTerms onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/feedback" element={<Feedback onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/delete-account" element={<DeleteAccount onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/support" element={<Support onBackToMain={() => window.location.href = '/'} />} />
        <Route path="/email-verified" element={<EmailVerified />} />
        <Route path="/auth-action" element={<AuthAction />} />
        <Route path="/invite/:gameId" element={<Invite />} />
        <Route path="/crew/:squadId" element={<Crew />} />
        <Route path="/event/:eventId" element={<Event />} />
        <Route path="/whats-new" element={<WhatsNew />} />
        <Route path="/whats-new/2.3" element={<WhatsNew23 />} />
        <Route path="/indoors" element={<Indoors />} />
        <Route path="/indoors/portal" element={<IndoorPortal />} />
        <Route path="/indoors/apply" element={<IndoorApply />} />
        <Route path="/indoor/:venueId" element={<IndoorPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)