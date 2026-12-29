import React from 'react';

export function TechnoraPixelMascot({ className = 'w-10 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Antennas */}
      <rect x="4" y="0" width="2" height="2" fill="currentColor" />
      <rect x="16" y="0" width="2" height="2" fill="currentColor" />
      <rect x="6" y="2" width="2" height="2" fill="currentColor" />
      <rect x="14" y="2" width="2" height="2" fill="currentColor" />
      {/* Head */}
      <rect x="6" y="4" width="10" height="2" fill="currentColor" />
      <rect x="4" y="6" width="14" height="2" fill="currentColor" />
      {/* Eyes row */}
      <rect x="2" y="8" width="4" height="2" fill="currentColor" />
      <rect x="8" y="8" width="6" height="2" fill="currentColor" />
      <rect x="16" y="8" width="4" height="2" fill="currentColor" />
      {/* Body */}
      <rect x="0" y="10" width="22" height="2" fill="currentColor" />
      <rect x="0" y="12" width="2" height="4" fill="currentColor" />
      <rect x="4" y="12" width="14" height="2" fill="currentColor" />
      <rect x="20" y="12" width="2" height="4" fill="currentColor" />
      {/* Feet */}
      <rect x="6" y="16" width="4" height="2" fill="currentColor" />
      <rect x="12" y="16" width="4" height="2" fill="currentColor" />
    </svg>
  );
}

export function PixelCornerBracket({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const rotation =
    position === 'tl'
      ? 'rotate(0deg)'
      : position === 'tr'
        ? 'rotate(90deg)'
        : position === 'br'
          ? 'rotate(180deg)'
          : 'rotate(270deg)';

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: rotation }}
      className={`w-6 h-6 text-[#cbf838] ${className}`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="22" height="3" fill="currentColor" />
      <rect x="0" y="0" width="3" height="22" fill="currentColor" />
      <rect x="6" y="6" width="3" height="3" fill="currentColor" />
      <rect x="24" y="0" width="3" height="3" fill="currentColor" />
      <rect x="0" y="24" width="3" height="3" fill="currentColor" />
    </svg>
  );
}
