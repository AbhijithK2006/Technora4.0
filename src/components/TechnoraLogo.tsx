import React from "react";

interface TechnoraPixelMarkProps {
  className?: string;
  color?: string;
}

/**
 * Exact 11x8 pixel-art TECHNORA mascot mark matching the uploaded brand emblem.
 */
export function TechnoraPixelMark({
  className = "w-9 h-7",
  color = "currentColor",
}: TechnoraPixelMarkProps) {
  return (
    <svg
      viewBox="0 0 11 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* Antennas */}
      <rect x="2" y="0" width="1" height="1" fill={color} />
      <rect x="8" y="0" width="1" height="1" fill={color} />
      <rect x="3" y="1" width="1" height="1" fill={color} />
      <rect x="7" y="1" width="1" height="1" fill={color} />
      {/* Crown */}
      <rect x="2" y="2" width="7" height="1" fill={color} />
      {/* Eye row (eyes open at x=3 and x=7) */}
      <rect x="1" y="3" width="2" height="1" fill={color} />
      <rect x="4" y="3" width="3" height="1" fill={color} />
      <rect x="8" y="3" width="2" height="1" fill={color} />
      {/* Shoulders & Face */}
      <rect x="0" y="4" width="11" height="1" fill={color} />
      {/* Arms & Torso */}
      <rect x="0" y="5" width="1" height="1" fill={color} />
      <rect x="2" y="5" width="7" height="1" fill={color} />
      <rect x="10" y="5" width="1" height="1" fill={color} />
      {/* Arm tips & Mouth sides */}
      <rect x="0" y="6" width="1" height="1" fill={color} />
      <rect x="2" y="6" width="1" height="1" fill={color} />
      <rect x="8" y="6" width="1" height="1" fill={color} />
      <rect x="10" y="6" width="1" height="1" fill={color} />
      {/* Feet */}
      <rect x="3" y="7" width="2" height="1" fill={color} />
      <rect x="6" y="7" width="2" height="1" fill={color} />
    </svg>
  );
}
