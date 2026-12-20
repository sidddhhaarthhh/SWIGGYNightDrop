import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

export function FoodImage({ src, alt, dishName, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || dishName}
        className={`flex flex-col items-center justify-center bg-zinc-200 px-4 text-center text-zinc-700 ${className}`}
      >
        <UtensilsCrossed className="h-7 w-7 text-zinc-500" />
        <span className="mt-1.5 text-xs font-bold">{dishName}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={400}
      height={240}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
