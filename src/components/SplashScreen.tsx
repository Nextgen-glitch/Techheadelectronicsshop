import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    // Auto-dismiss after 4.5 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 4500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed top-0 left-0 w-[100vw] h-[100vh] h-[100dvh] z-[9999] bg-white flex flex-col items-center justify-center overflow-hidden m-0 p-0">
      
      {/* Background Glow / Energy */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 0.15, 0.05], scale: [0.5, 1.2, 1] }}
        transition={{ duration: 4, ease: "easeOut" }}
        className="absolute w-[80vw] h-[80vw] max-w-[600px] max-h-[600px] rounded-full blur-[100px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0,255,254,0.4) 0%, rgba(38,108,134,0.1) 50%, rgba(255,255,255,0) 100%)'
        }}
      />

      {/* Radiating Rings */}
      <motion.div
        initial={{ opacity: 0.8, scale: 0.2 }}
        animate={{ opacity: 0, scale: 2.5 }}
        transition={{ duration: 3, ease: "easeOut", repeat: Infinity, repeatDelay: 1 }}
        className="absolute w-[200px] h-[200px] border border-[#266C86] rounded-full pointer-events-none opacity-20"
      />
      <motion.div
        initial={{ opacity: 0.5, scale: 0.5 }}
        animate={{ opacity: 0, scale: 3 }}
        transition={{ duration: 3.5, ease: "easeOut", repeat: Infinity, repeatDelay: 0.5 }}
        className="absolute w-[200px] h-[200px] border border-[#00FFFE] rounded-full pointer-events-none opacity-10"
      />

      {/* Rotating Tech Arc */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, ease: "linear", repeat: Infinity }}
        className="absolute w-[280px] h-[280px] md:w-[360px] md:h-[360px] rounded-full border-t border-r border-[#266C86]/20 pointer-events-none"
      />

      {/* Main Logo Container */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-48 h-48 md:w-64 md:h-64 flex items-center justify-center bg-white rounded-full shadow-[0_0_40px_rgba(38,108,134,0.08)] border border-[#266C86]/5 p-6 mb-8"
        >
          <img 
            src="/techhead_logo.png" 
            alt="TechHead Electronics Logo" 
            className="w-full h-full object-contain drop-shadow-sm"
          />
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1, ease: "easeOut" }}
          className="text-[#1B3747] font-display font-medium tracking-widest uppercase text-sm md:text-base opacity-80 text-center px-4"
        >
          Leave the Headache to Us!
        </motion.p>
      </div>

      {/* Loading Bar at bottom */}
      <div className="absolute bottom-12 w-48 md:w-64 h-[2px] md:h-1 bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          transition={{ duration: 4.3, ease: "easeInOut" }}
          className="w-full h-full bg-gradient-to-r from-[#266C86] to-[#00FFFE]"
        />
      </div>

      {/* Skip Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        onClick={onComplete}
        className="absolute top-6 right-6 md:top-8 md:right-8 z-20 px-4 py-2 bg-black/5 hover:bg-black/10 backdrop-blur-md border border-black/5 rounded-full text-[10px] md:text-xs font-bold text-gray-500 tracking-wider uppercase transition-colors"
      >
        Skip
      </motion.button>
    </div>
  );
}

