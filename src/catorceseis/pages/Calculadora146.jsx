import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Calculadora146 = () => {
    const navigate = useNavigate();

    useEffect(() => {
        navigate('/panel', { state: { activeTab: 'calculator' }, replace: true });
    }, [navigate]);

    return (
        <div className="min-h-screen bg-[#fdfaf6] dark:bg-[#020617] flex flex-col items-center justify-center font-sans">
            <div className="w-12 h-12 border-4 border-brand-tan/50 border-t-brand-brown-dark rounded-full animate-spin mb-4"></div>
            <div className="text-sm font-bold uppercase tracking-widest text-brand-brown-medium dark:text-gray-400">Cargando Presupuestador...</div>
        </div>
    );
};

export default Calculadora146;
