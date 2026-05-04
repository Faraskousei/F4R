import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Quote, Sparkles } from 'lucide-react';
import quotes from './quotesData';

export default function QuotesPopup() {
  const [show, setShow] = useState(false);
  const [randomQuote, setRandomQuote] = useState(null);

  useEffect(() => {
    // Logic: Tampilkan hanya 1x per session
    const hasShown = sessionStorage.getItem("quotesShown");
    
    if (!hasShown) {
      // Ambil quote random
      const selected = quotes[Math.floor(Math.random() * quotes.length)];
      setRandomQuote(selected);
      
      // Munculkan popup
      setShow(true);
      sessionStorage.setItem("quotesShown", "true");

      // Auto close dalam 8 detik (agar sempat baca)
      const autoClose = setTimeout(() => {
        setShow(false);
      }, 8000);

      return () => clearTimeout(autoClose);
    }
  }, []);

  return (
    <AnimatePresence>
      {show && randomQuote && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-lg px-6">
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-primary" />
                <span className="text-[10px] font-black text-main uppercase tracking-widest">Motivasi Hari Ini</span>
              </div>
              <button 
                onClick={() => setShow(false)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors text-muted"
              >
                <X size={14} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col items-center text-center relative">
              <Quote size={40} className="text-primary/5 absolute top-4 left-4 -scale-x-100" />
              
              <p className="text-sm md:text-base font-bold text-main leading-relaxed relative z-10 italic">
                "{randomQuote.text}"
              </p>
              
              <div className="mt-6 flex items-center gap-3">
                <div className="h-[1px] w-4 bg-slate-300 dark:bg-slate-700" />
                <p className="text-[10px] font-black text-primary uppercase tracking-widest">
                  {randomQuote.author}
                </p>
                <div className="h-[1px] w-4 bg-slate-300 dark:bg-slate-700" />
              </div>
            </div>

            {/* Progress Bar (Auto-close visual) */}
            <motion.div 
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 6, ease: "linear" }}
              className="h-0.5 bg-primary/30 w-full"
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
