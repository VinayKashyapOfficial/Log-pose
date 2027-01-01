import React, { useEffect, useState } from 'react';
import { getArcArt } from '../data/arcArtwork';
import type { ArcIconId } from '../types';

const SCENES: Array<{ id: ArcIconId; label: string; origin: string }> = [
  { id: 'romance-dawn', label: 'East Blue', origin: 'center 42%' },
  { id: 'water-7', label: 'Water 7', origin: 'center 38%' },
  { id: 'skypiea', label: 'Sky Island', origin: 'center 45%' },
  { id: 'arabasta', label: 'Arabasta', origin: 'center 52%' },
  { id: 'orange-town', label: 'Orange Town', origin: 'center 48%' },
];

const ROTATE_MS = 7500;

/**
 * Full-bleed spoiler-free painted One Piece seascape backdrop:
 * - Crossfades smoothly through 5 classic early-arc paintings
 * - Gentle Ken Burns drift + light ~10% Gaussian blur (blur(2px))
 *   so the ocean, skies, and islands remain crisp and recognizable
 * - Balanced dark navy scrim for strong text & glass-card contrast
 * - Respects prefers-reduced-motion automatically
 */
export const ScenicBackground: React.FC = () => {
  const [pair, setPair] = useState<{ index: number; prev: number | null }>({
    index: 0,
    prev: null,
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setPair((cur) => ({
        index: (cur.index + 1) % SCENES.length,
        prev: cur.index,
      }));
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ backgroundColor: '#050912' }}
    >
      {/* Crossfading painted One Piece islands & seas */}
      {SCENES.map((scene, i) => {
        const active = i === pair.index;
        const exiting = i === pair.prev && !active;
        return (
          <img
            key={scene.id}
            src={getArcArt(scene.id, true)}
            alt=""
            decoding="async"
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] object-cover transition-opacity duration-[1600ms] ease-in-out ${
              active ? 'opacity-100 scenic-drift' : exiting ? 'opacity-0 scenic-drift' : 'opacity-0'
            }`}
            style={{
              objectPosition: scene.origin,
              filter: 'blur(2.2px) saturate(1.08) brightness(0.76)',
              transform: 'scale(1.04)',
            }}
          />
        );
      })}

      {/* Balanced oceanic vignette keeping scenery clear & text razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(108deg, rgba(5, 9, 19, 0.72) 0%, rgba(7, 13, 28, 0.36) 48%, rgba(5, 9, 19, 0.58) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(5, 9, 19, 0.78) 0%, rgba(5, 9, 19, 0) 32%, rgba(5, 9, 19, 0.34) 100%)',
        }}
      />

      {/* Quiet bottom-left scene indicator */}
      <div className="hidden lg:flex items-center gap-2 fixed bottom-5 left-7 z-0">
        {SCENES.map((scene, i) => (
          <span
            key={scene.id}
            className="h-1.5 rounded-full transition-all duration-500"
            style={{
              width: i === pair.index ? '22px' : '6px',
              backgroundColor:
                i === pair.index ? 'rgba(247, 209, 112, 0.9)' : 'rgba(255, 255, 255, 0.35)',
            }}
          />
        ))}
        <span
          className="ml-2 text-[11px] font-bold tracking-wider uppercase"
          style={{ color: 'rgba(255, 255, 255, 0.65)' }}
        >
          {SCENES[pair.index].label}
        </span>
      </div>
    </div>
  );
};
