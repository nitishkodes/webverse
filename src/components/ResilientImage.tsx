import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'ECOTRACK MEDIA',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-surface-elevated border border-outline flex flex-col items-center justify-center gap-gutter-xs p-gutter-md text-center ${className}`}
      >
        <svg
          aria-hidden="true"
          className="w-6 h-6 text-primary shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <rect x="3" y="3" width="18" height="18" />
          <path d="M8 12H16M12 8V16" />
        </svg>
        <span className="font-mono text-mono-sm uppercase text-on-surface-muted truncate max-w-full">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
