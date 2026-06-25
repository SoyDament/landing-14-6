import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

import { Toaster } from 'sonner';

// ── Landing: carga inmediata (es el LCP de la página pública) ──
import Landing from './catorceseis/pages/Landing';

// ── Todo lo demás: carga diferida (lazy) ──────────────────────
// Layouts
const InvitationLayout  = lazy(() => import('./boda/layouts/InvitationLayout'));
const PartyLayout       = lazy(() => import('./boda/layouts/PartyLayout'));
const AdminLayout       = lazy(() => import('./boda/layouts/AdminLayout'));

// Pages — Boda
const Invitation        = lazy(() => import('./boda/pages/Invitation'));
const PartyHub          = lazy(() => import('./boda/pages/PartyHub'));
const AdminDashboard    = lazy(() => import('./boda/pages/AdminDashboard'));
const Login             = lazy(() => import('./boda/pages/Login'));

// Pages — Panel 14,6 (las más pesadas: recharts, jspdf, html2canvas)
const Panel146          = lazy(() => import('./catorceseis/pages/Panel146'));
const Calculadora146    = lazy(() => import('./catorceseis/pages/Calculadora146'));

// Fallback mientras carga un chunk diferido
const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#FDFCF0' }}>
    <div style={{ width: 40, height: 40, border: '3px solid #D2B48C', borderTopColor: '#61001D', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);



const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const ExternalRedirect = ({ to }) => {
  useEffect(() => { window.location.href = to; }, [to]);
  return null;
};

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(undefined); // undefined = loading
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  if (user === undefined) return null; // still checking
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return children;
};


const App = () => {
  return (
    <>
      <Toaster position="bottom-right" richColors />
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Landing Page — carga inmediata, sin Suspense propio */}
          <Route path="/" element={<Landing />} />

          {/* Invitation Flow (Fine Art) */}
          <Route element={<InvitationLayout />}>
            <Route path="/boda" element={<Invitation />} />
          </Route>

          {/* Party Hub Flow (Night Event) */}
          <Route element={<PartyLayout />}>
            <Route path="/fiesta" element={<PartyHub />} />
          </Route>

          {/* Admin Flow */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="login" element={<Login />} />
            <Route path="dashboard" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Route>

          {/* 14,6 Management System */}
          <Route path="/panel" element={<Panel146 />} />

          {/* Calculadora Standalone */}
          <Route path="/calculadora" element={
            <ProtectedRoute>
              <Calculadora146 />
            </ProtectedRoute>
          } />

          {/* Nere 15 Años - Redirección al entry point MPA */}
          <Route path="/nere/*" element={<ExternalRedirect to="/nere.html" />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default App;
