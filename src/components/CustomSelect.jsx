import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../utils/cn';

export default function CustomSelect({ value, onChange, options, placeholder = "-- Pilih --", label }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="block text-[10px] font-bold text-muted uppercase tracking-wider mb-2 ml-1">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-10 px-4 flex items-center justify-between text-xs font-bold transition-all input-base",
          isOpen ? "ring-2 ring-primary/20 border-primary" : ""
        )}
      >
        <span className={cn(selectedOption ? "text-main" : "text-muted")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown 
          size={14} 
          className={cn("text-muted transition-transform duration-300", isOpen ? "rotate-180" : "")} 
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.98 }}
            animate={{ opacity: 1, y: 5, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.98 }}
            transition={{ duration: 0.1 }}
            className="absolute z-[100] w-full mt-1 bg-bg-card border border-border-color rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5 space-y-1">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-[11px] font-bold transition-all",
                    value === opt.value 
                      ? "bg-primary text-white" 
                      : "text-muted hover:bg-bg-muted hover:text-main"
                  )}
                >
                  <div className="flex flex-col">
                    <span>{opt.label}</span>
                    {opt.email && (
                      <span className={cn("text-[9px] font-medium opacity-70", value === opt.value ? "text-white" : "text-muted")}>
                        {opt.email}
                      </span>
                    )}
                  </div>
                  {value === opt.value && <Check size={14} className="shrink-0" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
