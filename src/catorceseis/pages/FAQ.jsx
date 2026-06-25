import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';

const FAQS = [
    {
        q: "¿Cómo personalizo mi pedido?",
        a: "¡Es muy fácil! Elegí el producto que te guste y escribinos por WhatsApp. Ahí definimos colores, diseños y personalización con vos para que sea único."
    },
    {
        q: "¿Tienen stock inmediato?",
        a: "Algunos productos están disponibles para entrega rápida, pero al ser piezas personalizadas, la mayoría se crea a partir de tu pedido. Así garantizamos que sea algo especial y diseñado especialmente para vos."
    },
    {
        q: "¿Cuánto tardan en preparar un pedido?",
        a: "Hacemos todo lo posible para que esté listo cuanto antes. Si tenés una fecha importante o un evento en mente, contánosla desde el primer mensaje y la tomamos como prioridad."
    },
    {
        q: "¿Qué medios de pago aceptan?",
        a: "Aceptamos efectivo y transferencia bancaria. Por ahora no contamos con cobro online directo en la web, así que coordinamos el pago por WhatsApp al confirmar tu pedido."
    },
    {
        q: "¿Hacen envíos a otras zonas?",
        a: "Por ahora trabajamos con entregas en mano o coordinamos la logística caso a caso. ¡Estamos trabajando para habilitar envíos a toda la Argentina muy pronto!"
    },
    {
        q: "¿Hacen pedidos para empresas o eventos?",
        a: "¡Sí! Ya trabajamos con capillas y parroquias en pedidos grandes. Si tenés un evento, una comunidad o empresa en mente, escribinos; por cantidad manejamos descuentos especiales."
    },
    {
        q: "¿Puedo pedir algo que no esté en la web?",
        a: "¡Claro! Nos encanta desafiarnos. Si tenés una idea o un diseño especial, escribinos y vemos cómo darle forma. ¡Estamos para crear lo que imaginás!"
    }
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState(null);
    return (
        <section id="faq" className="py-24 px-6 bg-brand-white">
            <div className="container mx-auto max-w-3xl">
                <div className="text-center mb-16">
                    <span className="text-brand-burgundy font-black text-[10px] tracking-[0.4em] uppercase mb-4 block">
                        Despejá tus dudas
                    </span>
                    <h2 className="font-serif text-4xl text-brand-brown-dark italic">Preguntas Frecuentes</h2>
                </div>

                <div className="space-y-4">
                    {FAQS.map((faq, index) => (
                        <div key={index} className="border-b border-brand-tan/30 pb-4">
                            <button
                                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                className="w-full flex items-center justify-between py-4 text-left group"
                            >
                                <span className={`font-serif text-lg transition-colors duration-300 ${openIndex === index ? 'text-brand-burgundy' : 'text-brand-brown-dark'}`}>
                                    {faq.q}
                                </span>
                                <FaChevronDown className={`text-brand-burgundy transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`} />
                            </button>

                            <div className={`grid transition-all duration-300 ease-in-out ${openIndex === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                <p className="overflow-hidden text-brand-muted font-light leading-relaxed">
                                    {faq.a}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}