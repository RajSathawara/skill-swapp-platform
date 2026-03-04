import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
}

export function Card({ children, className = '', hover = false, glass = false }: CardProps) {
  const baseClasses = 'rounded-2xl border transition-all duration-300';
  const glassClasses = glass 
    ? 'backdrop-blur-lg bg-white/10 border-white/20 shadow-xl' 
    : 'bg-white border-gray-200 shadow-lg';
  const hoverClasses = hover ? 'hover:shadow-xl hover:scale-105' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${baseClasses} ${glassClasses} ${hoverClasses} ${className}`}
    >
      {children}
    </motion.div>
  );
}