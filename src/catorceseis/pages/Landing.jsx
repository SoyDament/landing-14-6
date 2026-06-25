import React from 'react';
import '../styles.css';

// ── Componentes de la Landing ──────────────────────────────────────────────
import Navbar        from '../components/Navbar';
import Hero          from '../components/Hero';
import SobreNosotros from '../components/SobreNosotros';
import Productos     from '../components/Productos';
import Footer        from '../components/Footer';

// ── Secciones próximas (aún en construcción) ──────────────────────────────
import FAQ      from './FAQ';
import Contacto from './Contacto';

/**
 * Landing — página principal de catorceseis.com.ar
 *
 * Orden de conversión:
 *   Navbar → Hero → Productos → SobreNosotros → FAQ → Contacto → Footer
 */
const Landing = () => (
  <>
    <Navbar />

    <main>
      <Hero />
      <Productos />
      <SobreNosotros />
      <FAQ />
      <Contacto />
    </main>

    <Footer />
  </>
);

export default Landing;