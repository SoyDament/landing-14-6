import React from 'react';

// Pure CSS marquee — smooth, no frame-by-frame updates, adjustable speed via --duration
const LiveMarquee = ({ items }) => {
    if (!items || items.length === 0) return null;

    // Duplicate enough to keep the belt seamless at any screen width
    const repeated = [...items, ...items, ...items, ...items];

    return (
        <div
            className="overflow-hidden whitespace-nowrap py-2.5 relative"
            style={{ '--marquee-duration': `${Math.max(40, items.length * 8)}s` }}
        >
            {/* Fade edges */}
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#050505] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#050505] to-transparent z-10 pointer-events-none" />

            <div
                className="inline-flex gap-10 animate-marquee"
                style={{ animationDuration: 'var(--marquee-duration)' }}
            >
                {repeated.map((item, i) => (
                    <span
                        key={i}
                        className="inline-flex items-center gap-2.5 text-[10px] font-outfit tracking-[0.2em] uppercase text-white/30"
                    >
                        <span className={`text-[8px] ${item.type === 'music' ? 'text-primary' : 'text-accent-pink/60'}`}>
                            {item.type === 'music' ? '♪' : '✦'}
                        </span>
                        {item.text}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default LiveMarquee;
