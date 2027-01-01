import React from 'react';
import type { ArcIconId, MovieIconId, SagaId } from '../types';
import { ArcIcon, SagaIcon } from './icons/ArcIcons';
import { MovieIcon } from './icons/MovieIcons';

interface TileProps {
  completed?: boolean;
  inProgress?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getTileStyles(completed: boolean, inProgress: boolean): React.CSSProperties {
  if (completed) {
    return {
      backgroundColor: 'var(--bg-accent)',
      borderColor: 'var(--bg-accent)',
      color: 'var(--amp-white)',
    };
  }
  if (inProgress) {
    return {
      backgroundColor: 'var(--bg-accent-soft)',
      borderColor: 'var(--text-link)',
      color: 'var(--text-link)',
    };
  }
  return {
    backgroundColor: 'var(--bg-surface)',
    borderColor: 'var(--border-default)',
    color: 'var(--text-primary)',
  };
}

const sizeMap = {
  sm: { box: 'h-9 w-9 rounded-lg', icon: 18 },
  md: { box: 'h-11 w-11 rounded-xl', icon: 22 },
  lg: { box: 'h-14 w-14 rounded-xl', icon: 28 },
};

export const ArcIconTile: React.FC<TileProps & { id: ArcIconId }> = ({
  id,
  completed = false,
  inProgress = false,
  size = 'md',
  className = '',
}) => (
  <div
    style={getTileStyles(completed, inProgress)}
    className={`inline-flex items-center justify-center border shrink-0 transition-colors duration-150 ${sizeMap[size].box} ${className}`}
  >
    <ArcIcon id={id} size={sizeMap[size].icon} />
  </div>
);

export const MovieIconTile: React.FC<TileProps & { id: MovieIconId }> = ({
  id,
  completed = false,
  inProgress = false,
  size = 'md',
  className = '',
}) => (
  <div
    style={getTileStyles(completed, inProgress)}
    className={`inline-flex items-center justify-center border shrink-0 transition-colors duration-150 ${sizeMap[size].box} ${className}`}
  >
    <MovieIcon id={id} size={sizeMap[size].icon} />
  </div>
);

export const SagaIconTile: React.FC<TileProps & { id: SagaId }> = ({
  id,
  completed = false,
  inProgress = false,
  size = 'sm',
  className = '',
}) => (
  <div
    style={getTileStyles(completed, inProgress)}
    className={`inline-flex items-center justify-center border shrink-0 transition-colors duration-150 ${sizeMap[size].box} ${className}`}
  >
    <SagaIcon id={id} size={sizeMap[size].icon} />
  </div>
);
