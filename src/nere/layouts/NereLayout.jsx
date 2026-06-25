import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const NereLayout = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      
      {/* Fondo decorativo */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black opacity-80"></div>
        
        {/* Brillos de esquinas */}
        <div className="absolute top-[-10%] left-[-10%] w-72 h-72 md:w-96 md:h-96 bg-indigo-900 rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 md:w-96 md:h-96 bg-blue-900 rounded-full mix-blend-screen filter blur-[100px] opacity-30"></div>

        {/* Mariposas decorativas */}
        <motion.div 
          initial={{ opacity: 0, x: -50, y: 50 }}
          animate={{ opacity: 0.15, x: 0, y: 0 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute top-16 sm:top-20 left-4 sm:left-10 text-3xl sm:text-4xl text-slate-400 rotate-12 hidden sm:block"
        >
          🦋
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 50, y: -50 }}
          animate={{ opacity: 0.12, x: 0, y: 0 }}
          transition={{ duration: 2.5, ease: "easeOut", delay: 0.5 }}
          className="absolute bottom-40 right-4 sm:right-20 text-4xl sm:text-6xl text-slate-300 -rotate-12 hidden sm:block"
        >
          🦋
        </motion.div>
      </div>

      {/* Contenido Principal */}
      <div className="relative z-10 w-full h-full">
        <Outlet />
      </div>
      
    </div>
  );
};

export default NereLayout;
