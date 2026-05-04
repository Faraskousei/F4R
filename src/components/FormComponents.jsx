import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import { AlertCircle, Loader2 } from 'lucide-react';

/**
 * Card Container for Form Sections
 */
export const FormCard = ({ children, className }) => (
  <div className={cn(
    "card-base p-6 sm:p-8 relative overflow-hidden transition-all",
    className
  )}>
    <div className="relative z-10">
      {children}
    </div>
  </div>
);

/**
 * Section Title with divider
 */
export const FormSection = ({ title, description, children, className }) => (
  <div className={cn("space-y-6", className)}>
    <div className="flex flex-col gap-1 border-l-4 border-primary pl-4 py-1">
      <h3 className="text-xs font-black text-main uppercase tracking-widest leading-none">
        {title}
      </h3>
      {description && (
        <p className="text-[10px] text-muted font-bold uppercase tracking-wider mt-1">
          {description}
        </p>
      )}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
      {children}
    </div>
  </div>
);

/**
 * Field Wrapper (Label + Input + Error)
 */
export const FieldWrapper = ({ 
  label, 
  icon: Icon, 
  error, 
  required, 
  children, 
  helper,
  fullWidth 
}) => (
  <div className={cn("space-y-2", fullWidth ? "md:col-span-2" : "")}>
    <div className="flex items-center justify-between px-1">
      <label className="flex items-center gap-2 text-[10px] font-bold text-muted uppercase tracking-wider">
        {Icon && <Icon size={12} className="text-primary" />}
        <span>{label} {required && <span className="text-rose-500">*</span>}</span>
      </label>
      {error && (
        <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
          <AlertCircle size={10} /> {error}
        </span>
      )}
    </div>
    
    <div className="relative group">
      {children}
    </div>

    {helper && !error && (
      <p className="text-[9px] text-muted font-bold uppercase tracking-wider ml-1">
        {helper}
      </p>
    )}
  </div>
);

/**
 * Standard Styled Input
 */
export const Input = ({ className, ...props }) => (
  <input
    className={cn(
      "input-base w-full h-10 px-4 text-xs font-bold text-main",
      "placeholder:text-muted/50 placeholder:font-medium transition-all",
      className
    )}
    {...props}
  />
);

/**
 * Standard Styled Select
 */
export const Select = ({ options = [], className, ...props }) => (
  <select
    className={cn(
      "w-full h-10 px-4 text-xs font-bold input-base text-main cursor-pointer",
      className
    )}
    {...props}
  >
    {options.map((opt, idx) => {
      if (opt.options) {
        return (
          <optgroup key={opt.label || idx} label={opt.label}>
            {opt.options.map((subOpt) => (
              <option key={subOpt.value} value={subOpt.value}>
                {subOpt.label}
              </option>
            ))}
          </optgroup>
        );
      }
      return (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      );
    })}
  </select>
);

/**
 * Standard Styled Textarea
 */
export const Textarea = ({ className, ...props }) => (
  <textarea
    className={cn(
      "w-full px-4 py-3 text-xs font-bold input-base text-main resize-none",
      "placeholder:text-muted/50 placeholder:font-medium",
      className
    )}
    {...props}
  />
);

/**
 * Modern Gradient Button
 */
export const Button = ({ 
  children, 
  variant = 'primary', 
  loading, 
  icon: Icon,
  className,
  ...props 
}) => {
  const variants = {
    primary: "btn-primary",
    secondary: "bg-gray-100 dark:bg-slate-800 text-main hover:bg-gray-200 dark:hover:bg-slate-700",
    outline: "bg-transparent border border-border-color text-main hover:bg-gray-50 dark:hover:bg-slate-800",
    danger: "bg-rose-500 text-white hover:bg-rose-600"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      disabled={loading}
      className={cn(
        "h-10 px-6 rounded-xl font-bold text-[10px] uppercase tracking-wider",
        "flex items-center justify-center gap-3 transition-all",
        variants[variant],
        loading && "opacity-70 cursor-not-allowed",
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <>
          {Icon && <Icon size={16} className="shrink-0" />}
          {children}
        </>
      )}
    </motion.button>
  );
};
