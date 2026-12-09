import React from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export default function Logo({ size = 'md', showTagline = false, href = '/', className = '' }: LogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base font-bold',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const content = (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Sleek TP Monogram Icon */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 border border-emerald-500/30 text-white font-extrabold tracking-tighter shadow-lg shadow-emerald-500/10 group`}
      >
        <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-emerald-500/20 via-transparent to-tele-accent/20 opacity-80" />
        <span className="relative z-10 flex items-center tracking-tight">
          <span className="text-white font-black">T</span>
          <span className="text-emerald-400 font-black -ml-0.5">P</span>
        </span>
        {/* Subtle accent dot */}
        <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
      </div>

      <div className="flex flex-col">
        <div className={`font-bold tracking-tight text-white flex items-center gap-1.5 ${textSizes[size]}`}>
          <span>Tele</span>
          <span className="text-emerald-400 font-semibold">Products</span>
        </div>
        {showTagline && (
          <span className="text-[10px] tracking-wider uppercase font-medium text-slate-400 -mt-0.5">
            Connect. Grow. Explore.
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center group transition hover:opacity-95">
        {content}
      </Link>
    );
  }

  return content;
}
