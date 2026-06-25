import React from 'react';
import { FaTrash } from 'react-icons/fa';

export const AdminCard = ({ children, onDelete }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-invitation-gold/30 p-6 relative flex flex-col gap-2 hover:shadow-md transition-all group">
        {onDelete && (
            <button
                onClick={onDelete}
                className="absolute top-4 right-4 text-invitation-brown/40 hover:text-red-500 transition-colors p-1 z-10"
            >
                <FaTrash size={12} />
            </button>
        )}
        {children}
    </div>
);
