import React from 'react';

/**
 * Tactile print & paper overlays rendered as pure inline SVG data URIs / patterns
 * so they remain crisp at 1600x900 and export 100% reliably with html-to-image.
 */
export const PaperGrainOverlay: React.FC<{ opacity?: number; dark?: boolean }> = ({
  opacity = 0.08,
  dark = false,
}) => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none"
    style={{ opacity, mixBlendMode: dark ? 'screen' : 'multiply' }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <filter id="paperNoiseFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#paperNoiseFilter)" />
  </svg>
);

export const HalftonePatternOverlay: React.FC<{
  color?: string;
  opacity?: number;
  size?: number;
}> = ({ color = '#18181b', opacity = 0.14, size = 10 }) => (
  <div
    className="absolute inset-0 pointer-events-none"
    style={{
      opacity,
      backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.6px)`,
      backgroundSize: `${size}px ${size}px`,
    }}
  />
);

export const MaskingTape: React.FC<{
  style?: React.CSSProperties;
  color?: string;
}> = ({ style, color = 'rgba(242, 229, 198, 0.78)' }) => (
  <div
    className="pointer-events-none"
    style={{
      width: 118,
      height: 32,
      backgroundColor: color,
      boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
      clipPath: 'polygon(2% 0%, 98% 2%, 100% 96%, 0% 100%, 1% 48%)',
      ...style,
    }}
  />
);
