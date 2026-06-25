import React from 'react';
import { FaArrowRight } from 'react-icons/fa';

const PRODUCTOS = [
  { tag: "⭐ Más vendido", title: "Stickers Creativos", img: "/assets/img/cat-stickers.webp", desc: "Holográficos, mate y comunes. Perfectos para decorar, regalar y personalizar todo lo que quieras.", link: "stickers" },
  { tag: "📸 Recuerdos", title: "Fotos y Recuerdos", img: "/assets/img/cat-polaroids.webp", desc: "Impresión de fotos en distintos formatos y tamaños. Tus mejores momentos, en papel, para siempre", link: "fotos Polaroid" },
  { tag: "✏️ Personalizá", title: "Cuadernos y Agendas", img: "/assets/img/cat-cuadernos.webp", desc: "Diseños exclusivos y personalización completa. Tu cuaderno, tu estilo, tu historia.", link: "un cuaderno" },
  { tag: "🙏 Fe", title: "Bijutería Católica", img: "/assets/img/cat-devocionarios.webp", desc: "Piezas con fe para llevar puestas o regalar. Detalles que acompañan tu camino espiritual.", link: "bijuteria catolica" }
];

export default function Productos() {
  return (
    <section id="soluciones" className="py-24 px-6 bg-white">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <span className="text-brand-burgundy font-black text-[10px] tracking-[0.4em] uppercase mb-4 block">
            Nuestras Soluciones
          </span>
          <h2 className="font-serif text-4xl text-brand-brown-dark italic mb-6">
            Todo lo que necesitás para<br />regalar con alma
          </h2>
          <p className="text-brand-muted max-w-lg mx-auto">
            Cada producto es creado con atención al detalle. Elegí tu categoría y escribinos por WhatsApp para personalizar tu pedido.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {PRODUCTOS.map((item, index) => (
            <article key={index} className="group relative h-80 overflow-hidden rounded-3xl shadow-lg border border-brand-tan/20 hover:shadow-2xl transition-all duration-500">
              <img
                src={item.img}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-brown-dark/90 via-brand-brown-dark/40 to-transparent p-8 flex flex-col justify-end text-white">
                <span className="text-xs font-bold uppercase tracking-widest text-[#dfc2aa] mb-2">{item.tag}</span>
                <h3 className="font-serif text-2xl mb-2">{item.title}</h3>
                <p className="text-sm text-white/90 mb-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                  {item.desc}
                </p>
                <a
                  href={`https://wa.me/5491125421366?text=Hola%2014%2C6!%20Quiero%20consultar%20por%20${item.link}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-[#dfc2aa] transition-colors"
                >
                  Consultar ahora <FaArrowRight />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Bloque adicional */}
        <div className="p-8 md:p-12 bg-brand-brown-dark rounded-3xl text-white text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 border border-brand-tan/20">
          <div className="max-w-xl">
            <h3 className="font-serif text-3xl mb-4 text-[#dfc2aa]">¿Buscás algo más?</h3>
            <p className="text-white/80 leading-relaxed">
              También hacemos impresión de folletos, souvenirs para eventos, señaladores y trabajos de imprenta en general.
              Contanos qué necesitás y lo armamos juntos.
            </p>
          </div>
          <a
            href="https://wa.me/5491125421366?text=Hola%2014%2C6!%20Quería%20consultarles%20por%20otros%20trabajos%20de%20imprenta."
            target="_blank" rel="noopener noreferrer"
            className="whitespace-nowrap px-8 py-4 bg-[#800020] text-white rounded-full font-bold uppercase tracking-widest hover:bg-white hover:text-brand-brown-dark transition-all shadow-lg"
          >
            Consultar otros trabajos
          </a>
        </div>
      </div>
    </section>
  );
}