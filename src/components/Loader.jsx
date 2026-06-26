// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Loader = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 1.8s for the load, then trigger completion fade out
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1800);

    const completeTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 2400); // Allow time for exit animation

    return () => {
      clearTimeout(timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loader-screen"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -30,
            scale: 0.98,
            filter: 'blur(10px)',
            transition: { duration: 0.6, ease: [0.6, 0.05, -0.01, 0.9] }
          }}
          className="fixed inset-0 z-50 bg-[#020d06] flex flex-col items-center justify-center text-white"
        >
          {/* Ambient Glowing Green Background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08)_0%,transparent_60%)] animate-pulse" />

          {/* Minimalist Grid Pattern Overlay */}
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center space-y-6 max-w-lg px-6 text-center">

            {/* ESTD Text Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10, letterSpacing: '0.1em' }}
              animate={{ opacity: 0.6, y: 0, letterSpacing: '0.25em' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-[10px] sm:text-xs font-bold text-amber-400 uppercase tracking-[0.25em]"
            >
              ESTD 1991 · KADIYAM
            </motion.div>

            {/* Brand Logo & Name Reveal */}
            <div className="flex flex-col items-center space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(5px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                className="relative"
              >
                {/* Emerald Glow behind logo */}
                <div className="absolute inset-0 bg-primary-500/10 blur-xl rounded-full scale-125" />
                <img
                  src="/nursery_logo.png"
                  alt="Sivanjaneya Nursery"
                  className="h-16 sm:h-20 w-auto object-contain brightness-0 invert relative z-10"
                />
              </motion.div>

              {/* Title Text */}
              <motion.h1
                initial={{ opacity: 0, y: 10, letterSpacing: '0.05em' }}
                animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                className="font-serif text-lg sm:text-3xl font-bold uppercase text-white tracking-[0.22em] font-sans whitespace-nowrap"
              >
                SIVANJANEYA NURSERY
              </motion.h1>
            </div>

            {/* Premium Progress Loading Line */}
            <div className="w-40 sm:w-48 h-[1.5px] bg-green-950/40 rounded-full overflow-hidden relative">
              <motion.div
                initial={{ left: '-100%' }}
                animate={{ left: '0%' }}
                transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-primary-400 to-amber-500"
              />
            </div>

            {/* Dynamic Status Text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest text-primary-300"
            >
              Loading Green Masterpieces...
            </motion.p>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Loader;
