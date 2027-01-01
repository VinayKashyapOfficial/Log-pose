import React from 'react';
import type { MovieIconId } from '../../types';

interface MovieIconProps {
  id: MovieIconId;
  size?: number;
  className?: string;
}

/**
 * 24 bespoke geometric One Piece Movie & TV Special Icons.
 * Pure currentColor vector geometry — zero hardcoded hex values.
 */
export const MovieIcon: React.FC<MovieIconProps> = ({ id, size = 22, className = '' }) => {
  const renderGlyph = (): React.ReactNode => {
    switch (id) {
      case 'movie-1':
        // The Movie — Woonan's treasure chest
        return (
          <>
            <rect x="4" y="8" width="16" height="11" rx="2" />
            <path d="M4 12.5H20" />
            <path d="M7 8C7 6 9.2 5 12 5C14.8 5 17 6 17 8" />
            <rect x="10.5" y="11" width="3" height="3.2" rx="0.6" />
          </>
        );
      case 'movie-2':
        // Clockwork Island — interlocking gear
        return (
          <>
            <circle cx="12" cy="12" r="3.4" />
            <circle cx="12" cy="12" r="6.8" />
            <path d="M12 3V5.2M12 18.8V21M3 12H5.2M18.8 12H21" />
            <path d="M5.6 5.6L7.2 7.2M16.8 16.8L18.4 18.4M18.4 5.6L16.8 7.2M7.2 16.8L5.6 18.4" />
          </>
        );
      case 'movie-3':
        // Chopper's Kingdom — crown & antlers
        return (
          <>
            <path d="M5 17.5L6.5 9.5L10 12.5L12 7.5L14 12.5L17.5 9.5L19 17.5H5Z" />
            <path d="M4 6.5L6.5 9.5" />
            <path d="M20 6.5L17.5 9.5" />
            <path d="M6 20H18" />
          </>
        );
      case 'movie-4':
        // Dead End Adventure — ship's helm wheel
        return (
          <>
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
            <path d="M12 3.2V10M12 14V20.8M3.2 12H10M14 12H20.8" />
            <path d="M5.8 5.8L10.6 10.6M13.4 13.4L18.2 18.2M18.2 5.8L13.4 10.6M10.6 13.4L5.8 18.2" />
          </>
        );
      case 'movie-5':
        // Cursed Holy Sword — crossed katana & moon
        return (
          <>
            <path d="M5 19L18.5 5.5" />
            <path d="M13 5.5C15 5 18 5 19.5 6.5" />
            <path d="M7.5 13.5L10.5 16.5" />
            <path d="M4.5 11A6.5 6.5 0 0 1 11 4.5" opacity="0.45" />
          </>
        );
      case 'movie-6':
        // Baron Omatsuri — blooming dark lily / flower
        return (
          <>
            <circle cx="12" cy="10.5" r="2" />
            <path d="M12 4.5C13.8 6 13.8 8 12 8.5C10.2 8 10.2 6 12 4.5Z" />
            <path d="M17.5 9.5C16.2 11.4 14.5 11.6 14 10.2C14.8 8.6 16.5 8.2 17.5 9.5Z" />
            <path d="M6.5 9.5C7.8 11.4 9.5 11.6 10 10.2C9.2 8.6 7.5 8.2 6.5 9.5Z" />
            <path d="M12 12.5V20" />
            <path d="M12 16.5C10 16.5 8.8 15.5 8.5 14" />
          </>
        );
      case 'movie-7':
        // Giant Mechanical Soldier — mecha crest
        return (
          <>
            <rect x="6" y="7" width="12" height="10" rx="2" />
            <path d="M12 4V7" />
            <circle cx="12" cy="3.5" r="1" fill="currentColor" stroke="none" />
            <rect x="8.5" y="10.5" width="7" height="2.4" rx="1" />
            <path d="M9 17V20M15 17V20M3.5 12H6M18 12H20.5" />
          </>
        );
      case 'movie-8':
        // Episode of Alabasta — desert hourglass
        return (
          <>
            <path d="M7 4.5H17" />
            <path d="M7 19.5H17" />
            <path d="M8 4.5C8 8.5 12 10 12 12C12 14 8 15.5 8 19.5" />
            <path d="M16 4.5C16 8.5 12 10 12 12C12 14 16 15.5 16 19.5" />
            <path d="M9.5 17.5H14.5" opacity="0.55" />
          </>
        );
      case 'movie-9':
        // Episode of Chopper Plus — snow crystal & blossom
        return (
          <>
            <circle cx="12" cy="12" r="2.2" />
            <path d="M12 4V9.8M12 14.2V20M4 12H9.8M14.2 12H20" />
            <path d="M6.8 6.8L10.3 10.3M13.7 13.7L17.2 17.2M17.2 6.8L13.7 10.3M10.3 13.7L6.8 17.2" opacity="0.5" />
          </>
        );
      case 'movie-10':
        // Film: Strong World — floating sky island & clouds
        return (
          <>
            <path d="M5 11H19L16 16L12 19.5L8 16L5 11Z" />
            <path d="M8.5 11V7.5L12 5.5L15.5 7.5V11" />
            <path d="M3 16.5C4.5 16.5 5 17.5 6.5 17.5" />
            <path d="M17.5 17.5C19 17.5 19.5 16.5 21 16.5" />
          </>
        );
      case 'movie-11':
        // Straw Hat Chase — flying hat with speed lines
        return (
          <>
            <path d="M9.5 12.5C9.5 9.2 11.4 7.5 13.5 7.5C15.6 7.5 17.5 9.2 17.5 12.5" />
            <ellipse cx="13.5" cy="13.2" rx="7" ry="2.2" />
            <path d="M3 9.5H6.5" />
            <path d="M2 13H4.8" />
            <path d="M3.5 16.5H8" />
          </>
        );
      case 'movie-12':
        // Film: Z — bold 'Z' slash mark in ring
        return (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M8.5 8.5H15.5L8.5 15.5H15.5" strokeWidth="2.1" />
          </>
        );
      case 'movie-13':
        // Film: Gold — casino star / gold bar diamond
        return (
          <>
            <path d="M12 3.5L14.3 9.7L20.5 12L14.3 14.3L12 20.5L9.7 14.3L3.5 12L9.7 9.7L12 3.5Z" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          </>
        );
      case 'movie-14':
        // Stampede — festival eternal pose & starburst banner
        return (
          <>
            <path d="M5 19V5.5" />
            <path d="M5 6.5H18.5L15.5 10.5L18.5 14.5H5" />
            <circle cx="11" cy="10.5" r="1.5" fill="currentColor" stroke="none" />
          </>
        );
      case 'movie-15':
        // Film: Red — Uta acoustic note & soundwave
        return (
          <>
            <path d="M10 16.5V6.5L18 4.8V14.5" />
            <circle cx="7.8" cy="16.8" r="2.2" />
            <circle cx="15.8" cy="14.8" r="2.2" />
            <path d="M4.5 9.5C5.2 10.8 5.2 12.2 4.5 13.5" opacity="0.55" />
            <path d="M20 7.5C20.8 9.2 20.8 11.2 20 13" opacity="0.55" />
          </>
        );
      case 'special-nami':
        // Episode of Nami — tangerine leaf & map pin
        return (
          <>
            <circle cx="12" cy="13.5" r="6" />
            <path d="M12 7.5V4.8" />
            <path d="M12 6C13.8 4.2 16 4.5 17 5.8C15.5 7 13.5 7 12 6Z" />
            <path d="M9.5 12C10.2 10.8 11.2 10.2 12.4 10.2" opacity="0.55" />
          </>
        );
      case 'special-merry':
        // Episode of Merry — Viking caravel sail
        return (
          <>
            <path d="M12 4.5V16" />
            <path d="M12 6.5C15.5 8 16.5 11.5 15.5 14.5H12" />
            <path d="M5 16H19L17 19.5H7L5 16Z" />
          </>
        );
      case 'special-3d2y':
        // 3D2Y — crossed-out clock / hourglass badge
        return (
          <>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 7.5V12L15 14" />
            <path d="M6.2 17.8L17.8 6.2" opacity="0.55" />
          </>
        );
      case 'special-sabo':
        // Episode of Sabo — top hat & flame plume
        return (
          <>
            <rect x="7" y="6.5" width="10" height="8.5" rx="1.2" />
            <path d="M7 12.5H17" />
            <path d="M4.5 15H19.5" />
            <path d="M12 4V6.5" />
            <path d="M7 19H17" opacity="0.4" />
          </>
        );
      case 'special-nebulandia':
        // Adventure of Nebulandia — mushroom island mist
        return (
          <>
            <path d="M4.5 13.5C4.5 8.5 7.8 5 12 5C16.2 5 19.5 8.5 19.5 13.5H4.5Z" />
            <path d="M9.5 13.5V19H14.5V13.5" />
            <circle cx="9.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="14.5" cy="10.2" r="1" fill="currentColor" stroke="none" />
          </>
        );
      case 'special-heart-of-gold':
        // Heart of Gold — heart faceted like gold gem
        return (
          <>
            <path d="M12 19.5L5.2 12.6C3.5 10.8 3.6 7.8 5.5 6.2C7.2 4.8 9.7 5 11.2 6.8L12 7.8L12.8 6.8C14.3 5 16.8 4.8 18.5 6.2C20.4 7.8 20.5 10.8 18.8 12.6L12 19.5Z" />
            <path d="M9.5 9.5L12 12L14.5 9.5" opacity="0.55" />
          </>
        );
      case 'special-east-blue':
        // Episode of East Blue — rising ocean sun & calm waves
        return (
          <>
            <path d="M7 14A5 5 0 0 1 17 14" />
            <path d="M12 5V6.5M5.5 8.5L6.8 9.5M18.5 8.5L17.2 9.5" />
            <path d="M3.5 15.5H20.5" />
            <path d="M5.5 18.8C7.5 17.8 9.5 19.8 12 18.8C14.5 17.8 16.5 19.8 18.5 18.8" />
          </>
        );
      case 'special-skypiea':
        // Episode of Skypiea — feathered wing on cloud
        return (
          <>
            <path d="M19.5 6C14 6.5 9.5 10 8 15.5C11.5 14 14.5 13 17.5 11.5" />
            <path d="M5 18H16C17.5 18 18.5 17 18.5 15.5" />
            <path d="M6.5 15.5C5 15.5 4 16.4 4 17.5" />
          </>
        );
      case 'special-fan-letter':
        // One Piece Fan Letter — sealed envelope with heart/stamp
        return (
          <>
            <rect x="3.5" y="6" width="17" height="12" rx="2" />
            <path d="M4.2 6.8L12 13L19.8 6.8" />
            <circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
};
