// Last update: 2026-05-09 01:37
import React, { useState } from 'react';
import { FaCheck, FaCamera, FaMusic, FaDatabase, FaCog, FaUsers, FaCommentDots, FaBell } from 'react-icons/fa';
import { useAdminData } from '../hooks/useAdminData';
import { useGuests } from '../hooks/useGuests';

// Components
import AdminDatabaseTab from '../components/admin/AdminDatabaseTab';
import AdminMusicTab from '../components/admin/AdminMusicTab';
import AdminPlaylistTab from '../components/admin/AdminPlaylistTab';
import { AdminPhotosTab } from '../components/admin/AdminPhotosTab';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';
import AdminRsvpTab from '../components/admin/AdminRsvpTab';
import { AdminNotificationsTab } from '../components/admin/AdminNotificationsTab';
import GlobalConfigTab from '../components/admin/GlobalConfigTab';

const StatCard = ({ title, value, subvalue, icon, color, active, onClick }) => (
    <button
        onClick={onClick}
        className={`relative overflow-hidden p-3 md:p-6 rounded-2xl transition-all duration-300 flex flex-col justify-center h-16 md:h-32 shadow-sm border
            ${active 
                ? 'bg-[#4A2818] text-white border-[#4A2818] shadow-xl md:scale-[1.05]' 
                : 'bg-white text-[#4A2818] border-gray-100 hover:border-invitation-gold hover:shadow-md'}`}
    >
        <div className="flex items-center md:flex-col md:items-start gap-3 md:gap-2">
            <span className={`p-1.5 md:p-2 rounded-lg text-sm md:text-xl shrink-0 ${active ? 'bg-white/20 text-white' : color + ' bg-opacity-10'}`}>
                {icon}
            </span>
            <div className="text-left overflow-hidden">
                <p className={`text-[14px] md:text-3xl font-sans font-bold leading-none truncate ${active ? 'text-white' : 'text-[#4A2818]'}`}>{value}</p>
                <p className={`text-[8px] md:text-[10px] uppercase font-black tracking-[0.05em] md:tracking-[0.1em] leading-tight truncate mt-0.5 md:mt-2 ${active ? 'text-white/60' : 'text-gray-400'}`}>{title}</p>
            </div>
        </div>
        {active && <div className="absolute -right-2 -bottom-2 opacity-5 text-6xl rotate-12 hidden md:block">{icon}</div>}
    </button>
);

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('database'); 
    const { stats: generalStats, rsvps, music, photos, messages, playlist, deleteItem, updateItem, addItem, migrateToPlaylist, migrateAll, clearDuplicates, hasMore, loadingMore, loadMore, updateConfig } = useAdminData();
    const { guests, stats: guestStats, addGuest, deleteGuest, updateGuest, loading: loadingGuests, hasMore: hasMoreGuests, loadingMore: loadingMoreGuests, loadMore: loadMoreGuests } = useGuests();

    const menuItems = [
        { id: 'database', label: 'Invitados', icon: <FaUsers />, value: guestStats.total, color: 'text-blue-500' },
        { id: 'rsvps', label: 'Confirmaciones', icon: <FaCheck />, value: rsvps?.length || 0, color: 'text-green-500' },
        { id: 'playlist', label: 'Playlist (YT)', icon: <FaMusic />, value: generalStats.playlist || 0, color: 'text-red-500' },
        { id: 'music', label: 'Sugerencias', icon: <FaMusic />, value: generalStats.canciones, color: 'text-purple-500' },
        { id: 'photos', label: 'Fotos', icon: <FaCamera />, value: generalStats.fotos, color: 'text-pink-500' },
        { id: 'messages', label: 'Muro', icon: <FaCommentDots />, value: messages?.length || 0, color: 'text-teal-500' },
        { id: 'notifications', label: 'Avisos', icon: <FaBell />, value: 'Push', color: 'text-indigo-500' },
        { id: 'config', label: 'Ajustes', icon: <FaCog />, value: 'Boda', color: 'text-amber-500' }
    ];

    return (
        <div className="pb-20 min-h-screen bg-[#F9F7F2] font-sans text-invitation-text p-3 md:p-12 relative overflow-hidden">
            <header className="mb-6 md:mb-12 flex justify-between items-center relative z-10 border-b border-gray-200/50 pb-4 md:pb-8">
                <div>
                    <h1 className="text-xl md:text-4xl font-sans text-[#4A2818] tracking-tight font-extrabold uppercase italic">Panel de Gestión</h1>
                    <p className="text-[7px] md:text-xs text-[#C19A6B] italic font-bold uppercase tracking-[0.2em] mt-1 md:mt-2">Mariana & Damian</p>
                </div>
                <div className="flex gap-4">
                    <a 
                        href="https://music.youtube.com/playlist?list=PLQbtaEuRCDCk1rf8i8wqxk8ekYvDi4m7Z&jct=CmpHoWAPWleSe7rUMvhW0g" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-red-600 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-red-700 transition-all shadow-md active:scale-95"
                    >
                        <FaMusic /> Mi Álbum Personal
                    </a>
                </div>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-6 mb-8 md:mb-16 relative z-10">
                {menuItems.map(item => (
                    <StatCard
                        key={item.id} title={item.label} value={item.value} icon={item.icon} color={item.color} active={activeTab === item.id} onClick={() => setActiveTab(item.id)}
                    />
                ))}
            </div>

            <div className="relative z-10 max-w-[1400px] mx-auto">
                {activeTab === 'database' && (
                    <AdminDatabaseTab 
                        guests={guests || []} 
                        guestStats={guestStats}
                        rsvps={rsvps}
                        deleteItem={deleteItem}
                        deleteGuest={deleteGuest} 
                        updateGuest={updateGuest} 
                        addGuest={addGuest}
                        hasMore={hasMoreGuests}
                        loadMore={loadMoreGuests}
                        loadingMore={loadingMoreGuests}
                    />
                )}
                {activeTab === 'rsvps' && (
                    <AdminRsvpTab 
                        rsvps={rsvps} 
                        deleteItem={deleteItem} 
                        hasMore={hasMore.rsvps} 
                        loadingMore={loadingMore.rsvps} 
                        loadMore={() => loadMore('rsvps')} 
                    />
                )}
                {activeTab === 'playlist' && <AdminPlaylistTab playlist={playlist} deleteItem={deleteItem} addItem={addItem} hasMore={hasMore.playlist} loadingMore={loadingMore.playlist} loadMore={() => loadMore('playlist')} />}
                {activeTab === 'music' && <AdminMusicTab music={music} deleteItem={deleteItem} updateItem={updateItem} addItem={addItem} migrateToPlaylist={migrateToPlaylist} migrateAll={migrateAll} clearDuplicates={clearDuplicates} hasMore={hasMore.music} loadingMore={loadingMore.music} loadMore={() => loadMore('music')} />}
                {activeTab === 'photos' && <AdminPhotosTab photos={photos} deleteItem={deleteItem} hasMore={hasMore.photos} loadingMore={loadingMore.photos} loadMore={() => loadMore('photos')} />}
                {activeTab === 'messages' && <AdminMessagesTab messages={messages} deleteItem={deleteItem} />}
                {activeTab === 'notifications' && <AdminNotificationsTab />}
                {activeTab === 'config' && <GlobalConfigTab updateConfig={updateConfig} />}
            </div>

            {loadingGuests && (
                <div className="fixed bottom-4 right-4 bg-white px-4 py-2 rounded-full shadow-lg border border-invitation-gold/20 flex items-center gap-2 z-50">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sincronizado</span>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
