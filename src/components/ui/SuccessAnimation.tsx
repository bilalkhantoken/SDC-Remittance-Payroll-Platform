import { useEffect, useState } from 'react';

const CONFETTI_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
const CONFETTI_COUNT = 36;

interface Piece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  rotate: number;
  size: number;
}

export function SuccessCheck({ size = 80 }: { size?: number }) {
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Pulse rings */}
      <span className="absolute inset-0 rounded-full bg-success-400/40 animate-pulse-ring" />
      <span className="absolute inset-0 rounded-full bg-success-400/30 animate-pulse-ring" style={{ animationDelay: '0.4s' }} />
      {/* Circle */}
      <svg viewBox="0 0 80 80" className="relative z-10" style={{ width: size, height: size }}>
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="#10B981"
          strokeWidth="3"
          strokeDasharray="226"
          strokeDashoffset="0"
          className="animate-scale-in"
          style={{ animationDuration: '0.4s' }}
        />
        <circle cx="40" cy="40" r="34" fill="#10B981" className="animate-scale-in" style={{ animationDuration: '0.4s' }} />
        <path
          d="M26 41 L35 50 L54 30"
          fill="none"
          stroke="white"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="48"
          strokeDashoffset="48"
          className="animate-check-draw"
        />
      </svg>
    </div>
  );
}

export function Confetti() {
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    const p: Piece[] = Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.3,
      duration: 1.2 + Math.random() * 0.8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotate: Math.random() * 360,
      size: 6 + Math.random() * 6,
    }));
    setPieces(p);
    const timer = setTimeout(() => setPieces([]), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute top-1/3"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
            borderRadius: '2px',
            transform: `rotate(${p.rotate}deg)`,
            animation: `confetti ${p.duration}s ${p.delay}s ease-out forwards`,
          }}
        />
      ))}
    </div>
  );
}
