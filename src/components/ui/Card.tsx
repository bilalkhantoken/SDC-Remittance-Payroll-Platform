import { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-card ${hover ? 'transition-all duration-200 hover:shadow-card-lg hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
