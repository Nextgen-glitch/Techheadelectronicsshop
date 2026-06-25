import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 6000; // 6 seconds
    const interval = 50; // Update every 50ms
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + step;
      });
    }, interval);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, duration);

    return () => {
      clearInterval(timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center overflow-hidden">
      {/* Background Circuit Decoration (Subtle) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <pattern id="circuit-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M0 50 H30 L50 30 H70 L100 0" fill="none" stroke="#266C86" strokeWidth="1" />
          <path d="M0 100 H20 L40 80 H60 L80 100" fill="none" stroke="#266C86" strokeWidth="1" />
          <circle cx="30" cy="50" r="2" fill="#266C86" />
          <circle cx="70" cy="30" r="2" fill="#266C86" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#circuit-pattern)" />
      </svg>

      <div className="relative flex flex-col items-center">
        {/* Glow Ring */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.1, 1],
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute inset-[-40px] rounded-full border-2 border-[#00FFFE] blur-xl"
        />

        {/* Logo Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="relative w-32 h-32 md:w-40 md:h-40 bg-white rounded-full flex items-center justify-center shadow-premium border border-black/5 p-4 z-10"
        >
          <img 
            src="/techhead_logo.png" 
            alt="TechHead Electronics" 
            className="w-full h-full object-contain"
          />
        </motion.div>

        {/* Brand Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-8 text-center"
        >
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#1B3747] uppercase font-display">
            TechHead <span className="text-[#266C86]">Electronics</span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-2 text-xs md:text-sm font-bold text-brand-muted tracking-widest uppercase italic"
          >
            Leave the Headache to Us!
          </motion.p>
        </motion.div>
      </div>

      {/* Progress Bar Container */}
      <div className="absolute bottom-12 w-full max-w-[280px] md:max-w-[320px] px-6">
        <div className="h-1 w-full bg-black/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#266C86] to-[#00FFFE]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 font-mono text-[8px] font-bold text-brand-muted tracking-tighter uppercase">
          <span>Initializing Systems</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Circuit Accent Lines (Cinematic) */}
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5, duration: 1.5, ease: "easeInOut" }}
        className="absolute bottom-0 left-0 w-1/3 h-px bg-gradient-to-r from-transparent to-[#266C86]/30 origin-left"
      />
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5, duration: 1.5, ease: "easeInOut" }}
        className="absolute bottom-0 right-0 w-1/3 h-px bg-gradient-to-l from-transparent to-[#266C86]/30 origin-right"
      />
    </div>
  );
}
