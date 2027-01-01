import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

const BASE = import.meta.env.BASE_URL || './';
export const MAIN_LOGO_URL = `${BASE}logo.png`;

/**
 * Main Straw Hat Jolly Roger logo supplied by the user.
 * Uses import.meta.env.BASE_URL so it works on both localhost and GitHub Pages.
 */
export const LogPoseMark: React.FC<BrandMarkProps> = ({ size = 28, className = '' }) => (
  <img
    src={MAIN_LOGO_URL}
    alt="Log Pose Logo"
    width={size}
    height={size}
    style={{ width: size, height: size }}
    className={`rounded-xl object-cover shrink-0 border border-[var(--op-border-gold)] ${className}`}
  />
);
