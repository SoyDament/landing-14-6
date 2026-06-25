import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
    FaBoxOpen, 
    FaWallet, 
    FaMoon, 
    FaSun, 
    FaEye, 
    FaEyeSlash, 
    FaTimes, 
    FaBackspace, 
    FaLock, 
    FaCalculator, 
    FaShoppingCart, 
    FaBookOpen, 
    FaTag, 
    FaGem,
    FaSignOutAlt,
    FaBars,
    FaChevronRight,
    FaHome,
    FaCog,
    FaInbox
} from 'react-icons/fa';

import DashboardTab from '../components/panel/DashboardTab';
import OrdersTab from '../components/panel/OrdersTab';
import FinancesTab from '../components/panel/FinancesTab';
import WishlistTab from '../components/panel/WishlistTab';
import SettingsTab from '../components/panel/SettingsTab';
import InventoryTab from '../components/panel/InventoryTab';
import BijouterieTab from '../components/panel/BijouterieTab';
import CalculatorTab from '../components/panel/CalculatorTab';
import LeadsTab from '../components/panel/LeadsTab';

const Panel146 = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showMobileNav, setShowMobileNav] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        return localStorage.getItem('theme146') === 'dark';
    });

    // Global Privacy State
    const [isBalanceVisible, setIsBalanceVisible] = useState(false);
    const [showPinPad, setShowPinPad] = useState(false);
    const [pinInput, setPinInput] = useState('');
    const [pinError, setPinError] = useState(false);

    // Grouped Tabs Schema
    const tabGroups = [
        {
            title: 'Principal',
            items: [
                { id: 'dashboard', label: 'Inicio', icon: FaHome },
            ]
        },
        {
            title: 'Negocio',
            items: [
                { id: 'orders', label: 'Pedidos', icon: FaBoxOpen },
                { id: 'finances', label: 'Finanzas', icon: FaWallet },
                { id: 'inventory', label: 'Precios', icon: FaTag },
                { id: 'leads', label: 'Contactos', icon: FaInbox },
            ]
        },
        {
            title: 'Herramientas',
            items: [
                { id: 'calculator', label: 'Presupuestador', icon: FaCalculator },
                { id: 'settings', label: 'Configuración', icon: FaCog },
            ]
        },
        {
            title: 'Complementos',
            items: [
                { id: 'wishlist', label: 'Deseos', icon: FaShoppingCart },
                { id: 'bijouterie', label: 'Bijou', icon: FaGem },
            ]
        }
    ];

    const toggleBalanceVisibility = () => {
        if (isBalanceVisible) {
            setIsBalanceVisible(false);
        } else {
            setShowPinPad(true);
            setPinInput('');
            setPinError(false);
        }
    };

    const handlePinDigit = (digit) => {
        setPinInput(prev => {
            if (prev.length < 6) {
                const newPin = prev + digit;
                if (newPin.length === 6) {
                    if (newPin === '191019') {
                        setIsBalanceVisible(true);
                        setTimeout(() => {
                            setShowPinPad(false);
                            setPinInput('');
                        }, 200);
                    } else {
                        setPinError(true);
                        setTimeout(() => {
                            setPinInput('');
                            setPinError(false);
                        }, 500);
                    }
                }
                return newPin;
            }
            return prev;
        });
        setPinError(false);
    };

    const handlePinBackspace = () => {
        setPinInput(prev => prev.slice(0, -1));
        setPinError(false);
    };

    const handlePinClear = () => {
        setPinInput('');
        setPinError(false);
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigate('/admin/login');
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    };

    // Keyboard support for PIN Pad
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!showPinPad) return;

            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                handlePinDigit(parseInt(e.key, 10));
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                handlePinBackspace();
            } else if (e.key === 'Escape' || e.key === 'Esc') {
                e.preventDefault();
                handlePinClear();
                setShowPinPad(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showPinPad, pinInput]);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                navigate('/admin/login', { state: { from: '/panel' } });
            }
            setAuthLoading(false);
        });
        return () => unsubscribe();
    }, [navigate]);

    useEffect(() => {
        if (location.state?.activeTab) {
            setActiveTab(location.state.activeTab);
        }
    }, [location]);

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme146', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme146', 'light');
        }
    }, [isDarkMode]);

    if (authLoading) {
        return (
            <div className="min-h-screen bg-[#fdfaf6] dark:bg-[#17100c] flex flex-col items-center justify-center font-sans">
                <div className="w-12 h-12 border-4 border-brand-tan/50 border-t-brand-brown-dark rounded-full animate-spin mb-4"></div>
                <div className="text-sm font-bold uppercase tracking-widest text-brand-brown-medium dark:text-[#c9b4a4]">Verificando sesión...</div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#fdfaf6] dark:bg-[#17100c] text-[#2c221e] dark:text-[#f7eedf] transition-colors duration-500 font-sans">
            
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col w-72 bg-white/70 dark:bg-[#211713]/80 border-r border-brand-tan/30 dark:border-brand-tan/10 backdrop-blur-xl h-screen sticky top-0 z-30 p-6 justify-between transition-colors">
                <div className="space-y-8">
                    {/* Logo/Brand Header */}
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-10 h-10 rounded-xl bg-brand-brown-dark dark:bg-brand-tan flex items-center justify-center shadow-md">
                            <span className="font-serif font-black text-xl text-white dark:text-brand-brown-dark">14</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-serif font-black tracking-tight text-brand-brown-dark dark:text-white leading-none">14,6 Libros</h1>
                            <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown-medium dark:text-brand-tan/80">Panel de Gestión</span>
                        </div>
                    </div>

                    {/* Global Privacy Toggle in Sidebar */}
                    <div className="bg-brand-beige/40 dark:bg-[#2b1f1a] border border-brand-tan/20 dark:border-brand-tan/10 rounded-2xl p-4 flex items-center justify-between shadow-inner">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black uppercase tracking-widest text-brand-brown-medium dark:text-[#c9b4a4]/80">Privacidad</span>
                            <span className="text-xs font-bold text-brand-brown-dark dark:text-white">
                                {isBalanceVisible ? 'Saldos Visibles' : 'Saldos Ocultos'}
                            </span>
                        </div>
                        <button
                            onClick={toggleBalanceVisibility}
                            className={`p-2.5 rounded-xl border transition-all ${
                                isBalanceVisible 
                                    ? 'bg-brand-brown-dark border-brand-brown-dark text-white dark:bg-brand-tan dark:border-brand-tan dark:text-brand-brown-dark shadow-sm' 
                                    : 'bg-white border-brand-tan/30 text-brand-brown-medium hover:bg-brand-beige/40 dark:bg-[#211713] dark:border-brand-tan/25 dark:text-[#c9b4a4]'
                            }`}
                            title={isBalanceVisible ? 'Ocultar Saldos' : 'Mostrar Saldos'}
                        >
                            {isBalanceVisible ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                        </button>
                    </div>

                    {/* Navigation Groups */}
                    <nav className="space-y-6">
                        {tabGroups.map(group => (
                            <div key={group.title} className="space-y-2">
                                <span className="text-[9px] font-black uppercase tracking-widest text-brand-burgundy dark:text-brand-tan/80 px-2 block">
                                    {group.title}
                                </span>
                                <div className="space-y-1">
                                    {group.items.map(item => {
                                        const Icon = item.icon;
                                        const isActive = activeTab === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() => setActiveTab(item.id)}
                                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                                                    isActive
                                                        ? 'bg-brand-brown-dark border border-brand-brown-dark text-white dark:bg-brand-tan dark:border-brand-tan dark:text-brand-brown-dark shadow-md translate-x-1'
                                                        : 'bg-transparent border border-transparent text-brand-brown-medium hover:bg-brand-tan/10 hover:text-brand-brown-dark dark:text-[#c9b4a4] dark:hover:bg-[#2b1f1a] dark:hover:text-white'
                                                }`}
                                            >
                                                <Icon size={16} />
                                                <span>{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="space-y-4 pt-4 border-t border-brand-tan/20 dark:border-brand-tan/15">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col min-w-0">
                            <span className="text-[9px] font-black uppercase tracking-widest text-brand-brown-medium dark:text-[#c9b4a4]/80">Usuario</span>
                            <span className="text-xs font-bold truncate dark:text-slate-300">{user.email}</span>
                        </div>
                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className="p-2.5 rounded-xl border bg-white border-brand-tan/30 text-brand-brown-medium hover:bg-brand-beige dark:bg-[#2b1f1a] dark:border-brand-tan/20 dark:text-yellow-400 dark:hover:bg-[#211713] transition-colors"
                            title={isDarkMode ? 'Tema Claro' : 'Tema Oscuro'}
                        >
                            {isDarkMode ? <FaSun size={16} /> : <FaMoon size={16} />}
                        </button>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-650 dark:text-red-400 rounded-2xl text-xs font-bold tracking-widest uppercase transition-all"
                    >
                        <FaSignOutAlt />
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Layout Wrapper */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Mobile Header */}
                <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-[#211713]/85 border-b border-brand-tan/20 dark:border-brand-tan/10 sticky top-0 z-40 backdrop-blur-md transition-colors">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-brand-brown-dark dark:bg-brand-tan flex items-center justify-center">
                            <span className="font-serif font-black text-sm text-white dark:text-brand-brown-dark">14</span>
                        </div>
                        <div>
                            <h1 className="text-sm font-serif font-black text-brand-brown-dark dark:text-white uppercase leading-none tracking-tight">14,6</h1>
                            <span className="text-[8px] font-black uppercase tracking-wider text-brand-brown-medium dark:text-brand-tan">
                                {tabGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label || 'Panel'}
                            </span>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleBalanceVisibility}
                            className={`p-2 rounded-lg border transition-all ${
                                isBalanceVisible 
                                    ? 'bg-brand-brown-dark border-brand-brown-dark text-white dark:bg-brand-tan dark:border-brand-tan dark:text-brand-brown-dark' 
                                    : 'bg-white border-brand-tan/30 text-brand-brown-medium dark:bg-[#2b1f1a] dark:border-brand-tan/20 dark:text-[#c9b4a4]'
                            }`}
                        >
                            {isBalanceVisible ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                        </button>
                        <button
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className="p-2 rounded-lg border bg-white border-brand-tan/30 text-brand-brown-medium dark:bg-[#2b1f1a] dark:border-brand-tan/20 dark:text-yellow-400"
                        >
                            {isDarkMode ? <FaSun size={14} /> : <FaMoon size={14} />}
                        </button>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 p-4 md:p-8 pb-28 lg:pb-8 max-w-7xl mx-auto w-full transition-all">
                    {activeTab === 'dashboard' && <DashboardTab setActiveTab={setActiveTab} />}
                    {activeTab === 'orders' && <OrdersTab isBalanceVisible={isBalanceVisible} />}
                    {activeTab === 'finances' && <FinancesTab isBalanceVisible={isBalanceVisible} toggleBalanceVisibility={toggleBalanceVisibility} />}
                    {activeTab === 'inventory' && <InventoryTab />}
                    {activeTab === 'calculator' && <CalculatorTab />}
                    {activeTab === 'wishlist' && <WishlistTab />}
                    {activeTab === 'bijouterie' && <BijouterieTab />}
                    {activeTab === 'settings' && <SettingsTab />}
                    {activeTab === 'leads' && <LeadsTab />}
                </main>

                {/* Mobile Bottom Dock Bar */}
                <nav className="fixed bottom-4 left-4 right-4 h-16 bg-white/85 dark:bg-[#211713]/90 backdrop-blur-xl border border-brand-tan/30 dark:border-brand-tan/15 rounded-2xl shadow-xl flex items-center justify-between px-6 z-40 lg:hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center gap-3">
                        {(() => {
                            const IconComp = tabGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.icon || FaBoxOpen;
                            return <IconComp className="text-brand-brown-dark dark:text-brand-tan text-xl" />;
                        })()}
                        <div className="flex flex-col">
                            <span className="text-[8px] font-black uppercase tracking-wider text-brand-brown-medium dark:text-[#c9b4a4] leading-none mb-0.5">Activo</span>
                            <span className="text-sm font-bold text-brand-brown-dark dark:text-white leading-none">
                                {tabGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label || 'Panel'}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowMobileNav(true)}
                        className="flex items-center gap-2 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-md transition-all active:scale-95"
                    >
                        <FaBars size={12} />
                        <span>Navegar</span>
                    </button>
                </nav>
            </div>

            {/* Mobile Navigation Bottom Sheet */}
            {showMobileNav && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-end justify-center lg:hidden">
                    <div className="absolute inset-0" onClick={() => setShowMobileNav(false)}></div>
                    
                    <div className="bg-[#fdfaf6] dark:bg-[#17100c] w-full max-w-lg rounded-t-[2.5rem] p-6 shadow-2xl relative z-10 border-t border-brand-tan/30 dark:border-brand-tan/15 animate-in slide-in-from-bottom duration-300">
                        <div className="w-12 h-1 bg-brand-tan/60 dark:bg-slate-700 rounded-full mx-auto mb-6"></div>
                        
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-xl font-serif font-black text-brand-brown-dark dark:text-white uppercase leading-none">Navegación</h3>
                                <span className="text-[9px] font-black uppercase tracking-widest text-brand-brown-medium dark:text-brand-tan/80">Selecciona una sección</span>
                            </div>
                            <button 
                                onClick={() => setShowMobileNav(false)} 
                                className="p-2 bg-white dark:bg-[#2b1f1a] rounded-full border border-brand-tan/20 dark:border-brand-tan/15 text-brand-brown-medium dark:text-[#c9b4a4]"
                            >
                                <FaTimes size={16} />
                            </button>
                        </div>

                        <div className="space-y-6 max-h-[50vh] overflow-y-auto pb-4 scrollbar-hide">
                            {tabGroups.map(group => (
                                <div key={group.title} className="space-y-2">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-brand-burgundy dark:text-brand-tan/85 px-2 block">
                                        {group.title}
                                    </span>
                                    <div className="grid grid-cols-1 gap-2">
                                        {group.items.map(item => {
                                            const Icon = item.icon;
                                            const isActive = activeTab === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    onClick={() => {
                                                        setActiveTab(item.id);
                                                        setShowMobileNav(false);
                                                    }}
                                                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-xs font-bold transition-all border ${
                                                        isActive
                                                            ? 'bg-brand-brown-dark border-brand-brown-dark text-white dark:bg-brand-tan dark:border-brand-tan dark:text-brand-brown-dark'
                                                            : 'bg-white border-brand-tan/10 text-brand-brown-medium hover:bg-brand-tan/5 dark:bg-[#2b1f1a] dark:border-brand-tan/10 dark:text-[#c9b4a4]'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Icon size={16} />
                                                        <span>{item.label}</span>
                                                    </div>
                                                    <FaChevronRight size={10} className="opacity-60" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-brand-tan/20 dark:border-brand-tan/15 flex flex-col gap-2">
                            <div className="text-[10px] text-gray-400 dark:text-[#c9b4a4] text-center font-bold">
                                Conectado como: {user.email}
                            </div>
                            <button
                                onClick={() => {
                                    setShowMobileNav(false);
                                    handleLogout();
                                }}
                                className="w-full py-4 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-xs font-bold tracking-widest uppercase transition-all text-center flex items-center justify-center gap-2"
                            >
                                <FaSignOutAlt />
                                <span>Cerrar Sesión</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Global PIN Pad Modal */}
            {showPinPad && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-[#211713] w-full max-w-sm rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <button onClick={() => setShowPinPad(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-[#c9b4a4]">
                            <FaTimes size={20} />
                        </button>
                        <div className="text-center mb-8 mt-4 flex flex-col items-center">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-[#2b1f1a] text-brand-brown-dark dark:text-brand-tan rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-brand-tan/15 shadow-sm">
                                <FaLock size={20} />
                            </div>
                            <h3 className="text-2xl font-black tracking-tighter text-gray-800 dark:text-white uppercase mb-1">Acceso Protegido</h3>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ingrese el código de seguridad</p>
                        </div>

                        <div className="flex justify-center gap-3 mb-8">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${i < pinInput.length ? 'bg-brand-brown-dark dark:bg-brand-tan scale-110' : 'bg-gray-200 dark:bg-gray-700'}`}></div>
                            ))}
                        </div>

                        <div className="h-6 mb-2">
                            {pinError && <p className="text-red-500 text-center text-xs tracking-widest uppercase font-bold animate-pulse">PIN Incorrecto</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-4 max-w-[240px] mx-auto mb-2">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                                <button key={num} onClick={() => handlePinDigit(num)} className="w-16 h-16 rounded-full bg-gray-50 border border-gray-100 dark:bg-[#2b1f1a] dark:border-brand-tan/20 hover:bg-brand-beige dark:hover:bg-[#211713] active:scale-95 flex items-center justify-center text-2xl font-black text-brand-brown-dark dark:text-white transition-all mx-auto shadow-sm">
                                    {num}
                                </button>
                            ))}
                            <button onClick={handlePinClear} className="w-16 h-16 rounded-full text-brand-burgundy dark:text-brand-tan flex items-center justify-center text-xs font-bold uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-900/30 active:scale-95 mx-auto transition-all">
                                Cancel
                            </button>
                            <button onClick={() => handlePinDigit(0)} className="w-16 h-16 rounded-full bg-gray-50 border border-gray-100 dark:bg-[#2b1f1a] dark:border-brand-tan/20 hover:bg-brand-beige dark:hover:bg-[#211713] active:scale-95 flex items-center justify-center text-2xl font-black text-brand-brown-dark dark:text-white transition-all mx-auto shadow-sm">
                                0
                            </button>
                            <button onClick={handlePinBackspace} className="w-16 h-16 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 active:scale-95 text-gray-500 dark:text-gray-400 flex items-center justify-center mx-auto transition-all">
                                <FaBackspace size={24} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Panel146;
