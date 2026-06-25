import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa'; // Asegúrate de tener react-icons

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Efecto para detectar scroll y poner fondo sólido
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed w-full top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-brand-white/95 shadow-md py-4' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 flex items-center justify-between">

        {/* Logo */}
        <a href="/" className="font-serif text-2xl font-bold text-brand-brown-dark">
          14<span className="text-brand-burgundy">,6</span>
        </a>

        {/* Nav Links Centrados (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 font-outfit text-brand-brown-dark">
          <a href="#nosotros" className="hover:text-brand-burgundy transition-colors">Nosotros</a>
          <a href="#soluciones" className="hover:text-brand-burgundy transition-colors">Productos</a>
          <a href="#faq" className="hover:text-brand-burgundy transition-colors">FAQ</a>
          <a href="#contacto" className="hover:text-brand-burgundy transition-colors">Contacto</a>
        </nav>

        {/* CTA Button */}
        <a
          href="https://wa.me/5491125421366"
          className="hidden md:flex bg-brand-burgundy text-white px-6 py-2 rounded-full font-bold hover:bg-brand-brown-dark transition-all"
        >
          Escribinos
        </a>

        {/* Mobile Toggle */}
        <button className="md:hidden text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-brand-white p-6 shadow-xl flex flex-col gap-4 text-center">
          <a href="#nosotros" onClick={() => setIsMobileMenuOpen(false)}>Nosotros</a>
          <a href="#soluciones" onClick={() => setIsMobileMenuOpen(false)}>Productos</a>
          <a href="#faq" onClick={() => setIsMobileMenuOpen(false)}>FAQ</a>
          <a href="#contacto" onClick={() => setIsMobileMenuOpen(false)}>Contacto</a>
        </div>
      )}
    </header>
  );
};

export default Navbar;