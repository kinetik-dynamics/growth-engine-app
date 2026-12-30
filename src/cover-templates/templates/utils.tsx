import React from 'react';
import type { TemplateFormat } from './types';

export function isWideFormat(format: TemplateFormat): boolean {
  return format === 'landscape' || format === 'blog';
}

export function isTallFormat(format: TemplateFormat): boolean {
  return format === 'portrait' || format === 'vertical';
}

export function clampTextStyle(lines: number): React.CSSProperties {
  return {
    display: '-webkit-box',
    WebkitLineClamp: lines,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    overflowWrap: 'break-word',
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#2563eb').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(37, 99, 235, ${alpha})`;
}

export function parseNumericValue(raw: string, fallback = 75): number {
  const cleaned = (raw || '').replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const BrandLogo: React.FC<{
  logoUrl?: string;
  brandName?: string;
  color?: string;
  accentColor?: string;
  size?: number;
}> = ({ logoUrl, brandName = 'KINETIK', color = '#ffffff', accentColor = '#2563eb', size = 28 }) => {
  if (logoUrl && logoUrl.trim().length > 0) {
    return (
      <div className="flex items-center gap-3">
        <img
          src={logoUrl}
          alt={brandName}
          style={{ height: size, maxWidth: size * 4.5, objectFit: 'contain' }}
        />
      </div>
    );
  }
  const initial = (brandName || 'K').trim().charAt(0).toUpperCase();
  return (
    <div className="flex items-center gap-3">
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.max(4, Math.round(size * 0.2)),
          backgroundColor: accentColor,
          color: '#ffffff',
          fontSize: Math.round(size * 0.56),
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          letterSpacing: '-0.03em',
          flexShrink: 0,
        }}
        className="tpl-font-grotesk"
      >
        {initial}
      </div>
      {brandName && (
        <span
          style={{
            color,
            fontSize: Math.round(size * 0.62),
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            lineHeight: 1,
          }}
          className="tpl-font-inter"
        >
          {brandName}
        </span>
      )}
    </div>
  );
};
