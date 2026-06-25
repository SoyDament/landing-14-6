import React, { useState } from 'react';
import { signInAnonymously } from 'firebase/auth';
import { auth } from '../../../firebase';
import { toast } from 'sonner';

const PartyLogin = ({ onLogin }) => {
    const [name, setName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) return;

        // Capitalizar nombres (Ej: "juan perez" -> "Juan Perez")
        const capitalizedName = trimmedName
            .split(' ')
            .filter(word => word.length > 0)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');

        try {
            // Solo autenticamos anónimamente si NO hay un usuario ya logueado (como un admin)
            if (!auth.currentUser) {
                await signInAnonymously(auth);
            }
            onLogin(capitalizedName);
            toast.success(`¡Bienvenido/a, ${capitalizedName}!`);
        } catch (error) {
            console.error("Error in party login:", error);
            toast.error("Error al ingresar a la fiesta. Reintentá.");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-6 font-sans text-white bg-[#0e0e0e] relative overflow-hidden">
            {/* Background Atmospheric Orbs */}
            <div className="absolute w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(128,0,32,0.15)_0%,transparent_70%)] blur-[80px] -top-[10%] -left-[10%] z-0 pointer-events-none"></div>
            <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(123,44,191,0.12)_0%,transparent_70%)] blur-[100px] -bottom-[5%] -right-[5%] z-0 pointer-events-none"></div>
            
            {/* Main Content Canvas */}
            <main className="relative z-10 w-full max-w-md flex flex-col items-center">
                
                {/* Header Section: Monogram and Date */}
                <div className="text-center mb-16 space-y-8 animate-fadeIn">
                    <h1 className="font-serif text-[84px] md:text-[100px] text-white tracking-tighter leading-none opacity-90 font-bold">
                        M & D
                    </h1>
                    <div className="font-sans text-xs text-white/50 tracking-[0.5em] border-t border-b border-white/5 py-4 inline-block px-8 uppercase font-bold">
                        16 . 05 . 26
                    </div>
                </div>

                {/* Login Form Section */}
                <form onSubmit={handleSubmit} className="w-full space-y-6">
                    <div className="relative group">
                        <input 
                            className="w-full px-6 py-5 rounded-xl text-lg text-white placeholder:text-white/20 text-center bg-white/5 backdrop-blur-[12px] border border-white/10 transition-all duration-300 focus:bg-white/10 focus:border-brand-burgundy/30 focus:shadow-[0_0_15px_rgba(128,0,32,0.2)] focus:outline-none" 
                            placeholder="Tu nombre y apellido" 
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <button 
                        type="submit"
                        className="w-full py-5 rounded-full font-sans font-bold text-white text-sm uppercase tracking-[0.2em] bg-gradient-to-br from-brand-burgundy to-primary shadow-[0_4px_20px_rgba(128,0,32,0.4)] transition-all duration-200 active:scale-95"
                    >
                        INGRESAR
                    </button>
                </form>

                <div className="mt-24 flex flex-col items-center gap-4 opacity-30">
                    <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
                    <span className="font-sans font-bold text-[10px] uppercase tracking-widest text-center">Bienvenidos a nuestra noche</span>
                </div>
            </main>

            {/* Hidden visual decorative element */}
            <div className="fixed inset-0 pointer-events-none border-[1px] border-white/5 m-4 rounded-[2rem]"></div>
        </div>
    );
};

export default PartyLogin;
