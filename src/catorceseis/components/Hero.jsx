import React from 'react';

const Hero = () => (
  <section id="inicio" className="relative min-h-screen flex items-center pt-28 pb-24 bg-gradient-to-br from-[#e7ded1] via-[#dfc2aa]/40 to-[#e7ded1] overflow-hidden">
    {/* Blobs animados */}
    <div className="absolute top-[-80px] right-[-60px] w-[300px] h-[300px] bg-[#825e41] rounded-full blur-[80px] opacity-40 animate-[blobFloat_12s_ease-in-out_infinite_alternate]" />

    <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center z-10">
      <div className="text-center md:text-left">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm px-4 py-1.5 rounded-full text-[#800020] font-medium text-sm mb-6 border border-[#800020]/30 shadow-sm">
          <span className="w-2 h-2 bg-[#25d366] rounded-full animate-pulse" />
          Envíos a toda Zona Sur
        </div>

        {/* Título */}
        <h1 className="font-serif text-[clamp(2.2rem,6vw,4.2rem)] font-bold text-[#5c3717] leading-[1.15] mb-6">
          Detalles que hablan<br />
          cuando las palabras<br />
          <span className="relative text-[#800020] inline-block after:content-[''] after:absolute after:bottom-1 after:left-0 after:w-full after:h-2 after:bg-[#dfc2aa] after:opacity-40 after:rounded-full after:-z-10">no alcanzan</span>
        </h1>

        {/* Descripción */}
        <p className="text-[#825e41] max-w-[500px] mx-auto md:mx-0 mb-8 leading-relaxed">
          Papelería creativa y regalos únicos hechos con amor en El Jagüel.
          Stickers holográficos, Polaroids, cuadernos y más, todo
          personalizado para vos.
        </p>

        {/* CTA Group */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
          <a
            href="https://wa.me/5491125421366?text=Hola%20Quiero%20armar%20un%20regalo"
            className="flex items-center justify-center gap-2 px-8 py-4 bg-[#25d366] text-white rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
            target="_blank" rel="noopener noreferrer"
          >
            Armá tu regalo
          </a>
          <a href="#soluciones" className="flex items-center justify-center px-8 py-4 border-2 border-[#dfc2aa] text-[#5c3717] rounded-full font-bold hover:bg-[#dfc2aa]/20 transition-colors">
            Ver productos ↓
          </a>
        </div>

        {/* Trust Bar */}
        <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-10 text-[#825e41] text-sm">
          <span>✓ +500 pedidos</span>
          <span>✓ Hecho a mano</span>
          <span>✓ Envíos Zona Sur</span>
        </div>
      </div>

      {/* Imagen */}
      <div className="flex justify-center">
        <img
          src="/assets/img/hero-bg.webp"
          alt="Papelería creativa 14,6"
          className="w-full max-w-[420px] rounded-[2rem] shadow-2xl aspect-[4/5] object-cover"
        />
      </div>
    </div>
  </section>
);

export default Hero;