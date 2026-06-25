import React from 'react';

const SobreNosotros = () => (
  <section id="nosotros" className="py-16 md:py-24 px-6 bg-[#FDFCF0]/50 border-t border-[#D2B48C]/20 relative overflow-hidden">
    <div className="max-w-4xl mx-auto text-center relative z-10">
      <div className="mb-8 md:mb-12">
        <p className="text-[#61001D] font-black text-[10px] tracking-[0.4em] uppercase mb-4">
          Nuestra Historia
        </p>
        <h2 className="font-serif text-3xl md:text-5xl text-[#2C1810] italic">
          ¿Quiénes somos?
        </h2>
      </div>

      <div className="space-y-4 md:space-y-6 text-[#5C4033] font-light text-base md:text-xl leading-relaxed max-w-3xl mx-auto px-4 md:px-0">
        <p>
          Detrás de cada sticker, cada foto impresa y cada cuaderno personalizado en 14,6,
          estamos <strong>Mariana y Damián</strong>.
        </p>
        <p>
          Nuestro nombre nace de una convicción:{' '}
          <span className="italic font-serif text-[#61001D]">
            "Yo soy el Camino, la Verdad y la Vida"
          </span>{'   '}
          (Juan 14,6). No solo creamos papelería: pensamos cada pieza para que organices
          tus ideas, guardes tus recuerdos y tengas algo que te acompañe en tu día a día
          y en tu fe.
        </p>
        <p>
          Trabajamos desde El Jagüel, Zona Sur, y le ponemos atención a cada detalle de
          cada pedido, sea un sticker, una foto o una pieza de bijutería católica.{' '}
          <span className="font-medium text-[#2C1810]">
            Gracias por dejarnos ser parte de tu historia.
          </span>
        </p>
      </div>
    </div>
  </section>
);

export default SobreNosotros;
