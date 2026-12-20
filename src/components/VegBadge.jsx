import React from 'react';

export function VegBadge({ isVeg, className = '' }) {
  return (
    <span
      role="img"
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${
        isVeg ? 'border-[#1BA672]' : 'border-[#E43B4F]'
      } ${className}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isVeg ? 'bg-[#1BA672]' : 'bg-[#E43B4F]'
        }`}
      />
    </span>
  );
}
