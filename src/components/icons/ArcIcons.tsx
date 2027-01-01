import React from 'react';
import type { ArcIconId, SagaId } from '../../types';

interface IconProps {
  id: ArcIconId;
  size?: number;
  className?: string;
}

/**
 * 49 bespoke geometric One Piece Arc Icons.
 * Pure currentColor vector geometry — zero hardcoded hex values.
 */
export const ArcIcon: React.FC<IconProps> = ({ id, size = 22, className = '' }) => {
  const renderGlyph = (): React.ReactNode => {
    switch (id) {
      case 'romance-dawn':
        // Iconic Straw Hat silhouette
        return (
          <>
            <path d="M6.5 14C6.5 9.8 9.8 7 12 7C14.2 7 17.5 9.8 17.5 14" />
            <path d="M6.7 12.2H17.3" />
            <ellipse cx="12" cy="14.5" rx="9" ry="2.6" />
          </>
        );
      case 'orange-town':
        // Circus tent top & star / Buggy carnival crest
        return (
          <>
            <path d="M4 19L12 5L20 19H4Z" />
            <path d="M12 5V19" />
            <path d="M9.5 19V15.5C9.5 14.4 10.6 13.5 12 13.5C13.4 13.5 14.5 14.4 14.5 15.5V19" />
            <circle cx="12" cy="3.5" r="1" fill="currentColor" stroke="none" />
          </>
        );
      case 'syrup-village':
        // Usopp's slingshot
        return (
          <>
            <path d="M12 20V12" />
            <path d="M12 12L7 6.5" />
            <path d="M12 12L17 6.5" />
            <path d="M7.5 7.5Q12 10.5 16.5 7.5" strokeDasharray="1.5 1.5" />
            <circle cx="12" cy="10" r="1.4" fill="currentColor" stroke="none" />
          </>
        );
      case 'baratie':
        // Chef toque hat on waves (floating restaurant)
        return (
          <>
            <path d="M7.5 13V16.5H16.5V13" />
            <path d="M7.5 13C5.8 13 5 11.7 5 10.2C5 8.5 6.4 7.3 8 7.6C8.6 5.6 10.2 4.5 12 4.5C13.8 4.5 15.4 5.6 16 7.6C17.6 7.3 19 8.5 19 10.2C19 11.7 18.2 13 16.5 13" />
            <path d="M4 19.5C6 18.3 8 20.7 10 19.5C12 18.3 14 20.7 16 19.5C18 18.3 19.5 19.5 20.5 19.5" />
          </>
        );
      case 'arlong-park':
        // Shark dorsal fin cutting waves
        return (
          <>
            <path d="M6 16C8.5 11 10.5 7.5 14 5C13.4 9.5 14.8 13 17.5 16" />
            <path d="M3 16.5C5.5 15 8 18 10.5 16.5C13 15 15.5 18 18 16.5C19.5 15.7 20.5 16.2 21 16.5" />
            <path d="M4 20C6.5 18.8 9 21 12 19.8C15 18.6 17.5 21 20 19.8" />
          </>
        );
      case 'buggy-chronicles':
        // Treasure map scroll & pin
        return (
          <>
            <rect x="4" y="6" width="16" height="12" rx="2" />
            <path d="M8 10L12 14L16 10" />
            <circle cx="15.5" cy="14.5" r="1.5" />
            <path d="M7.5 15H10" />
          </>
        );
      case 'loguetown':
        // Lightning bolt hitting execution platform
        return (
          <>
            <path d="M13 3L7 12H12L10.5 17.5L17 9.5H12.2L13 3Z" />
            <path d="M4 20H20" />
            <path d="M6 20V18H18V20" />
          </>
        );
      case 'warship-island':
        // Millennial dragon wing feather
        return (
          <>
            <path d="M19 5C13.5 5.5 8.5 9.5 5 19C12 16.5 16.5 12 19 5Z" />
            <path d="M5 19L15 9" />
            <path d="M9 13H12.5" />
          </>
        );
      case 'reverse-mountain':
        // Twin steep mountain peaks & ascending canal
        return (
          <>
            <path d="M3 19L8.5 6L12 13L15.5 6L21 19" />
            <path d="M12 13V19" />
            <path d="M2.5 19H21.5" />
            <path d="M10.5 16.5L12 15L13.5 16.5" />
          </>
        );
      case 'whisky-peak':
        // Desert cactus silhouette
        return (
          <>
            <path d="M12 20V5" />
            <path d="M12 5C10.9 5 10 5.9 10 7V14" />
            <path d="M12 5C13.1 5 14 5.9 14 7V14" />
            <path d="M10 13H7C6.4 13 6 12.6 6 12V9.5" />
            <path d="M14 11H17C17.6 11 18 10.6 18 10V8" />
            <path d="M5 20H19" />
          </>
        );
      case 'koby-meppo':
        // Marine seagull emblem / training anchor
        return (
          <>
            <path d="M4 11C6.5 7.5 10 8 12 11.5C14 8 17.5 7.5 20 11" />
            <path d="M12 11.5V19" />
            <path d="M8.5 16.5C9.5 18.2 10.7 19 12 19C13.3 19 14.5 18.2 15.5 16.5" />
          </>
        );
      case 'little-garden':
        // Prehistoric volcano & rising plume
        return (
          <>
            <path d="M3 19L9.2 9.5H14.8L21 19H3Z" />
            <path d="M10.5 9.5C9.5 7 11.5 5 13 5.5C14.8 4 17 5.5 16.5 7.5" />
            <path d="M9.8 13.5L12 12L14.2 13.5" />
          </>
        );
      case 'drum-island':
        // Cherry blossom petal & medical cross inside
        return (
          <>
            <path d="M12 3.5C14 6.5 18 6 19.5 9C17 11.5 19.5 15 16.5 17C14 16 13.5 19.5 12 20.5C10.5 19.5 10 16 7.5 17C4.5 15 7 11.5 4.5 9C6 6 10 6.5 12 3.5Z" />
            <path d="M12 9.5V14.5" />
            <path d="M9.5 12H14.5" />
          </>
        );
      case 'arabasta':
        // Desert sun above pyramid dunes
        return (
          <>
            <circle cx="12" cy="8.5" r="3" />
            <path d="M12 3V4" />
            <path d="M7 5L7.8 5.8" />
            <path d="M17 5L16.2 5.8" />
            <path d="M3 19L9.5 11.5L16 19H3Z" />
            <path d="M12.5 19L16.5 14L21 19H12.5Z" />
          </>
        );
      case 'post-arabasta':
        // Crossed friendship X mark bandage
        return (
          <>
            <rect x="4" y="8" width="16" height="8" rx="4" />
            <path d="M10 10L14 14" />
            <path d="M14 10L10 14" />
          </>
        );
      case 'goat-island':
        // Curved ram/goat horn
        return (
          <>
            <path d="M12 20V13" />
            <path d="M12 13C12 8.5 8 5.5 5 8C3.5 9.3 4.2 12 6.5 12C8 12 8.8 11 8.5 10" />
            <path d="M12 13C12 8.5 16 5.5 19 8C20.5 9.3 19.8 12 17.5 12C16 12 15.2 11 15.5 10" />
            <path d="M9.5 20H14.5" />
          </>
        );
      case 'ruluka-island':
        // Rainbow Mist concentric arcs
        return (
          <>
            <path d="M4 17A8 8 0 0 1 20 17" />
            <path d="M7 17A5 5 0 0 1 17 17" />
            <path d="M10 17A2 2 0 0 1 14 17" />
            <path d="M3 19.5H21" />
          </>
        );
      case 'jaya':
        // Compass needle pointing up to the sky
        return (
          <>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 6L14.5 12L12 18L9.5 12L12 6Z" />
            <path d="M4 12H6" />
            <path d="M18 12H20" />
          </>
        );
      case 'skypiea':
        // Golden Bell on clouds
        return (
          <>
            <path d="M12 4V6" />
            <path d="M7.5 14C7.5 9.5 9.2 6.5 12 6.5C14.8 6.5 16.5 9.5 16.5 14L18 16H6L7.5 14Z" />
            <circle cx="12" cy="17.5" r="1.4" />
            <path d="M4 20.2H20" />
          </>
        );
      case 'g8-fortress':
        // Marine fortress shield & watchtower
        return (
          <>
            <path d="M12 3.5L19 6.5V12C19 16.2 16 19.2 12 20.5C8 19.2 5 16.2 5 12V6.5L12 3.5Z" />
            <path d="M9 11V9H15V11" />
            <path d="M10 11V16H14V11" />
            <path d="M12 9V16" />
          </>
        );
      case 'long-ring':
        // Elongated bamboo ring / Davy Back flag
        return (
          <>
            <ellipse cx="12" cy="12" rx="8.5" ry="4" transform="rotate(-18 12 12)" />
            <circle cx="12" cy="12" r="2.2" />
            <path d="M4 19C7 17.5 17 17.5 20 19" />
          </>
        );
      case 'oceans-dream':
        // Seahorse-like memory swirl & crescent
        return (
          <>
            <path d="M14.5 4.5A7.5 7.5 0 1 0 19.5 15.5A6 6 0 0 1 14.5 4.5Z" />
            <path d="M14.5 11C15.8 11 16.5 12 16 13C15.4 14 14 13.7 13.8 12.6" />
            <circle cx="17.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
          </>
        );
      case 'foxy-return':
        // Twin split-horn silhouette (Foxy mask)
        return (
          <>
            <path d="M6 19C6 14 8.5 10.5 12 10.5C15.5 10.5 18 14 18 19" />
            <path d="M9.5 11L5.5 4.5" />
            <path d="M14.5 11L18.5 4.5" />
            <circle cx="10" cy="14.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="14" cy="14.5" r="1" fill="currentColor" stroke="none" />
          </>
        );
      case 'water-7':
        // Fountain canal & shipwright arch
        return (
          <>
            <path d="M4 19H20" />
            <path d="M6 19V11C6 7.7 8.7 5 12 5C15.3 5 18 7.7 18 11V19" />
            <path d="M9.5 19V13C9.5 11.6 10.6 10.5 12 10.5C13.4 10.5 14.5 11.6 14.5 13V19" />
            <path d="M12 5V8.5" />
          </>
        );
      case 'enies-lobby':
        // Gates of Justice towering arches
        return (
          <>
            <path d="M5 20V5H19V20" />
            <path d="M3 7H21" />
            <path d="M9 20V11H15V20" />
            <path d="M12 5V11" />
            <path d="M5 14H9" />
            <path d="M15 14H19" />
          </>
        );
      case 'post-enies-lobby':
        // Bounty poster / News Coo newspaper
        return (
          <>
            <rect x="5" y="4" width="14" height="16" rx="1.8" />
            <rect x="8" y="7.5" width="8" height="5.5" rx="0.8" />
            <path d="M8 15.8H16" />
            <path d="M9.5 18H14.5" />
          </>
        );
      case 'ice-hunter':
        // Crisp 6-point snowflake
        return (
          <>
            <path d="M12 3.5V20.5" />
            <path d="M4.6 7.75L19.4 16.25" />
            <path d="M19.4 7.75L4.6 16.25" />
            <path d="M10 5.5L12 7L14 5.5" />
            <path d="M10 18.5L12 17L14 18.5" />
          </>
        );
      case 'thriller-bark':
        // Haunted gothic bat wings over moon
        return (
          <>
            <path d="M3 13C5.5 9.5 7.5 11.5 9 9C10 11 11 11 12 9C13 11 14 11 15 9C16.5 11.5 18.5 9.5 21 13C18.5 13 17.5 14.5 17 16C15.5 14.2 13.8 14.2 12 16C10.2 14.2 8.5 14.2 7 16C6.5 14.5 5.5 13 3 13Z" />
            <circle cx="12" cy="12" r="9" opacity="0.25" />
          </>
        );
      case 'spa-island':
        // Hot spring steam waves
        return (
          <>
            <ellipse cx="12" cy="17" rx="8" ry="2.8" />
            <path d="M8.5 12.5C7.5 10.5 9.5 9 8.5 7" />
            <path d="M12 12C11 9.8 13 8 12 5.5" />
            <path d="M15.5 12.5C14.5 10.5 16.5 9 15.5 7" />
          </>
        );
      case 'sabaody':
        // Floating resin soap bubbles cluster
        return (
          <>
            <circle cx="9.5" cy="13.5" r="5" />
            <circle cx="16.5" cy="8.5" r="3.2" />
            <circle cx="17.5" cy="16.5" r="2.2" />
            <path d="M7.5 11.8A2.8 2.8 0 0 1 10 10.2" />
          </>
        );
      case 'boss-luffy':
        // Traditional Edo lantern
        return (
          <>
            <path d="M9.5 4.5H14.5" />
            <path d="M9.5 19.5H14.5" />
            <rect x="6.5" y="6.5" width="11" height="11" rx="5.5" />
            <path d="M6.8 10H17.2" />
            <path d="M6.8 14H17.2" />
          </>
        );
      case 'amazon-lily':
        // Kuja serpent bow & arrow
        return (
          <>
            <path d="M7 4.5C14.5 7 14.5 17 7 19.5" />
            <path d="M7 4.5V19.5" opacity="0.5" />
            <path d="M4.5 12H19.5" />
            <path d="M16.5 9L19.5 12L16.5 15" />
          </>
        );
      case 'impel-down':
        // Prison cell bars & padlock key
        return (
          <>
            <rect x="4" y="4.5" width="16" height="15" rx="1.5" />
            <path d="M8.5 4.5V19.5" />
            <path d="M12 4.5V19.5" />
            <path d="M15.5 4.5V19.5" />
            <path d="M4 11H20" />
          </>
        );
      case 'marineford':
        // Crescent bay marine fortress & crossed waves
        return (
          <>
            <path d="M4 17V9H8V6H16V9H20V17" />
            <path d="M10 17V12H14V17" />
            <path d="M3 19.5C5.5 17.8 8 21 12 19.2C16 17.4 18.5 21 21 19.2" />
          </>
        );
      case 'post-war':
        // Three sake cups of brotherhood
        return (
          <>
            <path d="M3.5 12H8.5L7.6 15.5H4.4L3.5 12Z" />
            <path d="M9.5 10.5H14.5L13.6 14.5H10.4L9.5 10.5Z" />
            <path d="M15.5 12H20.5L19.6 15.5H16.4L15.5 12Z" />
            <path d="M3 18.5H21" />
            <circle cx="12" cy="6.8" r="1.3" fill="currentColor" stroke="none" />
          </>
        );
      case 'return-sabaody':
        // Twin reunion bubbles & upward arrow
        return (
          <>
            <circle cx="8.5" cy="14" r="4" />
            <circle cx="15.5" cy="14" r="4" />
            <path d="M12 9V4" />
            <path d="M9.5 6.5L12 4L14.5 6.5" />
          </>
        );
      case 'fish-man-island':
        // Royal Neptune trident
        return (
          <>
            <path d="M12 20V4.5" />
            <path d="M6.5 6.5V10.5C6.5 12.5 8.8 13.5 12 13.5C15.2 13.5 17.5 12.5 17.5 10.5V6.5" />
            <path d="M5 7.5L6.5 5.5L8 7.5" />
            <path d="M10.5 6L12 4L13.5 6" />
            <path d="M16 7.5L17.5 5.5L19 7.5" />
          </>
        );
      case 'zs-ambition':
        // Navy anchor crossed by slash
        return (
          <>
            <circle cx="12" cy="6" r="2" />
            <path d="M12 8V19" />
            <path d="M7.5 14C7.5 17 9.5 19 12 19C14.5 19 16.5 17 16.5 14" />
            <path d="M4.5 18.5L19.5 5.5" />
          </>
        );
      case 'punk-hazard':
        // Split fire & ice Erlenmeyer flask
        return (
          <>
            <path d="M9.5 4.5H14.5" />
            <path d="M10 4.5V9.5L5.2 17.2C4.6 18.2 5.3 19.5 6.5 19.5H17.5C18.7 19.5 19.4 18.2 18.8 17.2L14 9.5V4.5" />
            <path d="M12 9.5V19.5" opacity="0.55" />
            <path d="M7.2 15.5H16.8" />
          </>
        );
      case 'caesar-retrieval':
        // Drifting gas cloud ring
        return (
          <>
            <path d="M7 16.5H17.5C19.2 16.5 20.5 15.2 20.5 13.5C20.5 11.9 19.3 10.6 17.7 10.5C17.2 7.8 14.9 5.8 12 5.8C8.8 5.8 6.2 8.4 6.2 11.5C4.7 11.9 3.5 13.1 3.5 14.7C3.5 15.7 4.9 16.5 7 16.5Z" />
            <circle cx="10.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
            <circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
          </>
        );
      case 'dressrosa':
        // Doflamingo Birdcage dome & rose stem
        return (
          <>
            <path d="M4 19C4 11.5 7.5 5 12 5C16.5 5 20 11.5 20 19H4Z" />
            <path d="M12 5V19" />
            <path d="M8.2 7C7.5 11 7.5 15 7.8 19" />
            <path d="M15.8 7C16.5 11 16.5 15 16.2 19" />
            <path d="M5.2 13.5H18.8" />
          </>
        );
      case 'silver-mine':
        // Pickaxe & mineral crystal
        return (
          <>
            <path d="M6 19L15.5 9.5" />
            <path d="M11 6C14 6.2 16.8 9 17 12" />
            <path d="M13 4.5L19.5 11" opacity="0.45" />
            <path d="M5 10L7.5 7.5L10 10L7.5 12.5L5 10Z" />
          </>
        );
      case 'zou':
        // Giant Zunesha elephant silhouette & moon
        return (
          <>
            <circle cx="17.5" cy="6.5" r="2.2" />
            <path d="M5 19V13.5C5 10.5 7.2 8.5 10.5 8.5H13.5C15.5 8.5 17 9.8 17 11.8V16C17 17.5 18 18.2 19.2 18.2" />
            <path d="M8.5 19V14.5" />
            <path d="M13 19V14.5" />
            <path d="M8.5 8.5V6.5H13V8.5" opacity="0.6" />
          </>
        );
      case 'marine-rookie':
        // Marine rank cap emblem
        return (
          <>
            <path d="M4.5 13L7 7.5H17L19.5 13" />
            <path d="M3.5 13H20.5L19 16.5H5L3.5 13Z" />
            <path d="M10.5 10.2H13.5" />
          </>
        );
      case 'whole-cake':
        // Three-tier wedding cake with cherry top
        return (
          <>
            <rect x="4" y="15" width="16" height="4.5" rx="1" />
            <rect x="6.5" y="10.5" width="11" height="4.5" rx="1" />
            <rect x="9" y="6.8" width="6" height="3.7" rx="0.8" />
            <circle cx="12" cy="4.6" r="1.5" />
          </>
        );
      case 'levely':
        // Summit crown of world kings
        return (
          <>
            <path d="M4 17.5L5.8 8.5L9.8 12.2L12 6.5L14.2 12.2L18.2 8.5L20 17.5H4Z" />
            <path d="M5 19.8H19" />
          </>
        );
      case 'wano':
        // Wano Torii gate
        return (
          <>
            <path d="M3.5 6.8C7.5 8 16.5 8 20.5 6.8" />
            <path d="M5.5 10.5H18.5" />
            <path d="M7.5 7.5V20" />
            <path d="M16.5 7.5V20" />
            <path d="M12 7.5V10.5" />
          </>
        );
      case 'egghead':
        // Futuristic Egghead dome & orbital ring
        return (
          <>
            <path d="M5.5 16.5C5.5 10 8 4.8 12 4.8C16 4.8 18.5 10 18.5 16.5" />
            <path d="M4 16.5H20" />
            <ellipse cx="12" cy="12" rx="9" ry="2.6" transform="rotate(-14 12 12)" />
            <path d="M8.5 19.5H15.5" />
          </>
        );
      case 'elbaph':
        // Viking horned helm & World Tree peak
        return (
          <>
            <path d="M6.5 15.5C6.5 11.4 9 8.5 12 8.5C15 8.5 17.5 11.4 17.5 15.5V18H6.5V15.5Z" />
            <path d="M6.8 12C4.5 11.2 3.5 9 4.5 6C6 7.5 7 9 8 10" />
            <path d="M17.2 12C19.5 11.2 20.5 9 19.5 6C18 7.5 17 9 16 10" />
            <path d="M12 8.5V18" opacity="0.55" />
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

interface SagaIconProps {
  id: SagaId;
  size?: number;
  className?: string;
}

export const SagaIcon: React.FC<SagaIconProps> = ({ id, size = 20, className = '' }) => {
  const map: Record<SagaId, ArcIconId> = {
    'east-blue': 'romance-dawn',
    'arabasta': 'arabasta',
    'sky-island': 'skypiea',
    'water-7': 'enies-lobby',
    'thriller-bark': 'thriller-bark',
    'summit-war': 'marineford',
    'fish-man-island': 'fish-man-island',
    'dressrosa': 'dressrosa',
    'whole-cake-island': 'whole-cake',
    'wano-country': 'wano',
    'final-saga': 'egghead',
  };
  return <ArcIcon id={map[id]} size={size} className={className} />;
};
