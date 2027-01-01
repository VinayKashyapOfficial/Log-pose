import React from 'react';

const BASE = import.meta.env.BASE_URL || './';
const WALLPAPER_URL = `${BASE}art/wallpaper.jpg`;

/**
 * Full-page One Piece island wallpaper shared by the Sign In page and the main app.
 * Uses a light ~10% blur (2.4px) with a balanced dark scrim so the bright sky,
 * island peaks, and turquoise waves stay vividly visible while keeping dark-glass
 * typography sharp and readable.
 */
export const WallpaperBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: '#061426' }}
    >
      <img
        src={WALLPAPER_URL}
        alt=""
        decoding="async"
        className="absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)] object-cover object-center"
        style={{
          filter: 'blur(2.4px) saturate(1.06) brightness(0.84)',
          transform: 'scale(1.04)',
        }}
      />

      {/* Balanced translucent dark ocean scrim for crisp contrast over bright sky & clouds */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 14, 30, 0.56) 0%, rgba(5, 16, 32, 0.34) 48%, rgba(4, 12, 24, 0.52) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(4, 12, 24, 0.08) 0%, rgba(3, 9, 20, 0.42) 100%)',
        }}
      />
    </div>
  );
};
