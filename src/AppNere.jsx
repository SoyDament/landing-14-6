import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';

import NereLayout from './nere/layouts/NereLayout';
import NereLanding from './nere/pages/nere/NereLanding';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const AppNere = () => {
  return (
    <>
      <Toaster position="bottom-right" richColors />
      <ScrollToTop />
      <Routes>
        <Route element={<NereLayout />}>
          {/* Si entran a /nere directamente oa /nere/ algo, los atajamos aquí */}
          <Route path="/nere" element={<NereLanding />} />
          <Route path="*" element={<Navigate to="/nere" replace />} />
        </Route>
      </Routes>
    </>
  );
};

export default AppNere;
