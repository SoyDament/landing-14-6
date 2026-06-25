import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebase';
import { useNavigate, useLocation } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from || '/panel'; // Changed default to Panel146

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        try {
            const trimmedEmail = email.trim();
            const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);

            const adminEmails = ['somoscatorceseis@gmail.com', 'dobalmarian@gmail.com', 'damiangcarballo@gmail.com'];
            if (adminEmails.includes(userCredential.user.email)) {
                const target = location.state?.from ? location.state.from : '/panel';
                navigate(target, { replace: true });
            } else {
                navigate(from, { replace: true });
            }
        } catch (err) {
            console.error(err);
            setError('Credenciales inválidas. Verifica tu correo y contraseña.');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl border border-gray-100 w-full max-w-sm">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-serif font-bold text-gray-800">Catorce Seis</h1>
                    <p className="text-xs uppercase tracking-widest text-gray-500 mt-2 font-bold">Acceso Interno</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-500 p-4 rounded-lg mb-6 text-sm text-center border border-red-100 font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <input
                            type="email"
                            placeholder="Correo electrónico"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-4 text-sm text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-burgundy/50 bg-gray-50 transition-all font-medium outline-none"
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-4 text-sm text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-burgundy/50 bg-gray-50 transition-all font-medium outline-none"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-brand-brown-dark text-white p-4 rounded-lg hover:bg-brand-burgundy transition-colors font-bold tracking-wide shadow-sm uppercase text-sm mt-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Iniciando...' : 'Ingresar'}
                    </button>
                </form>

                <p className="text-center text-[10px] text-gray-400 mt-6 uppercase tracking-widest">
                    Sistema Privado y Restringido
                </p>
            </div>
        </div>
    );
};

export default Login;
