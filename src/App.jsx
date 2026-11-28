import { useEffect, useLayoutEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { LangProvider } from './i18n.jsx';
import { PlanProvider, TimeProvider } from './state.jsx';
import { Loader, MobileBar, Nav } from './components/Chrome.jsx';
import Cursor from './components/Cursor.jsx';
import PlanTrip from './sections/PlanTrip.jsx';
import Footer from './sections/Footer.jsx';
import Home from './pages/Home.jsx';
import FleetPage from './pages/FleetPage.jsx';
import VehiclePage from './pages/VehiclePage.jsx';
import TripPage from './pages/TripPage.jsx';
import RoutePage from './pages/RoutePage.jsx';
import BuilderPage from './pages/BuilderPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import { GuidePage, GuidesIndex } from './pages/GuidePages.jsx';
import NotFound from './pages/NotFound.jsx';
import { ScrollTrigger, scrollToId, scrollTop, startSmoothScroll } from './lib/motion.js';
import { useMeta } from './seo.js';
import { autoTrack } from './lib/track.js';
import { rescan } from './lib/sound.js';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useIso(() => {
    if (hash) requestAnimationFrame(() => setTimeout(() => scrollToId(hash.slice(1)), 60));
    else scrollTop();
    const id = setTimeout(() => { ScrollTrigger.refresh(); rescan(); }, 120);
    return () => clearTimeout(id);
  }, [pathname, hash]);
  return null;
}

function Meta() {
  const { pathname } = useLocation();
  useMeta(pathname);
  return null;
}

export default function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => { startSmoothScroll(); return autoTrack(); }, []);
  useEffect(() => { if (ready) ScrollTrigger.refresh(); }, [ready]);

  return (
    <LangProvider>
      <TimeProvider>
        <PlanProvider>
          {!ready && <Loader onDone={() => setReady(true)} />}
          <ScrollManager />
          <Meta />
          <Cursor />
          <Nav />
          <main>
            <Routes>
              <Route path="/" element={<Home ready={ready} />} />
              <Route path="/fleet" element={<FleetPage />} />
              <Route path="/fleet/:slug" element={<VehiclePage />} />
              <Route path="/trips/:slug" element={<TripPage />} />
              <Route path="/routes/:slug" element={<RoutePage />} />
              <Route path="/trip-builder" element={<BuilderPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/guides" element={<GuidesIndex />} />
              <Route path="/guides/:slug" element={<GuidePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <PlanTrip />
          </main>
          <Footer />
          <MobileBar />
        </PlanProvider>
      </TimeProvider>
    </LangProvider>
  );
}
