import React from 'react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';

const Footer = () => (
  <footer className="bg-brand-brown-dark text-white/80 pt-32 pb-10" id="footer-contacto">
    <div className="container mx-auto px-6">
      <div className="grid md:grid-cols-3 gap-12 mb-16">
        {/* Brand */}
        <div className="space-y-4">
          <div className="font-serif text-2xl font-bold text-white">14<span className="text-white">,6</span></div>
          <p className="text-sm leading-relaxed max-w-xs">
            Papelería creativa y detalles únicos desde El Jagüel, Zona Sur.
            Cada producto se hace con amor y dedicación para que tus regalos cuenten historias.
          </p>
        </div>

        {/* Links Productos */}
        <div className="space-y-4">
          <h3 className="font-bold uppercase tracking-widest text-sm text-white">Productos</h3>
          <div className="flex flex-col gap-2 text-sm">
            <a href="https://wa.me/5491125421366?text=Hola%20Quiero%20stickers" className="hover:text-[#dfc2aa] transition-colors">Stickers</a>
            <a href="https://wa.me/5491125421366?text=Hola%20Quiero%20Polaroids" className="hover:text-[#dfc2aa] transition-colors">Fotos Polaroid</a>
            <a href="https://wa.me/5491125421366?text=Hola%20Quiero%20un%20cuaderno" className="hover:text-[#dfc2aa] transition-colors">Cuadernos</a>
            <a href="https://wa.me/5491125421366?text=Hola%20Quiero%20devocionarios" className="hover:text-[#dfc2aa] transition-colors">Devocionarios</a>
          </div>
        </div>

        {/* Links Contacto */}
        <div className="space-y-4">
          <h3 className="font-bold uppercase tracking-widest text-sm text-white">Contacto</h3>
          <div className="flex flex-col gap-2 text-sm">
            <a href="https://wa.me/5491125421366" className="hover:text-[#dfc2aa] transition-colors">WhatsApp</a>
            <a href="https://www.instagram.com/somos14.6/" className="hover:text-[#dfc2aa] transition-colors">Instagram</a>
            <a href="mailto:somoscatorceseis@gmail.com" className="hover:text-[#dfc2aa] transition-colors">Email</a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-sm">
        <p>© 2026 14,6 — Papelería Creativa. El Jagüel, Buenos Aires.</p>
        <div className="flex gap-4">
          <a href="https://www.instagram.com/somos14.6/" className="p-2 bg-white/5 rounded-full hover:bg-[#800020] transition-all"><FaInstagram /></a>
          <a href="https://wa.me/5491125421366" className="p-2 bg-white/5 rounded-full hover:bg-[#800020] transition-all"><FaWhatsapp /></a>
        </div>
      </div>
    </div> {/* Aquí se cierra el container correctamente */}

    {/* Botón flotante (FAB) - Visible solo en móviles (lg:hidden) */}
    <a
      href="https://wa.me/5491125421366?text=Hola%2014%2C6!%20Vi%20la%20web"
      className="fixed bottom-6 right-6 w-14 h-14 bg-[#25d366] rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform z-50 lg:hidden"
      target="_blank" rel="noopener noreferrer"
      aria-label="Enviar mensaje por WhatsApp"
    >
      <FaWhatsapp className="text-2xl" />
    </a>
  </footer>
);

export default Footer;