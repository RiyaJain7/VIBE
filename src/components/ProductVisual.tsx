import React, { useState } from 'react';
import { Headphones } from 'lucide-react';
import { COLOR_OPTIONS } from '../data/catalog';
import { ColorId } from '../types';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  colorId?: ColorId;
  darkBackdrop?: boolean;
  aspectClass?: string;
  className?: string;
  showColorTint?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  alt,
  colorId,
  darkBackdrop = false,
  aspectClass = 'aspect-[4/3]',
  className = '',
  showColorTint = false,
}) => {
  const [failed, setFailed] = useState(false);
  const activeColor = colorId
    ? COLOR_OPTIONS.find((c) => c.id === colorId)
    : undefined;

  return (
    <div
      className={`relative overflow-hidden ${aspectClass} ${
        darkBackdrop ? 'bg-[#101010]' : 'bg-[#F3F4F5]'
      } ${className}`}
    >
      {!failed ? (
        <>
          <img
            src={imageUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
            style={
              showColorTint && activeColor
                ? { filter: activeColor.imageFilter }
                : undefined
            }
          />
          {showColorTint && activeColor && (
            <div
              className="absolute inset-0 pointer-events-none transition-colors duration-300"
              style={{
                backgroundColor: activeColor.tintOverlay,
                mixBlendMode: darkBackdrop ? 'screen' : 'multiply',
              }}
            />
          )}
        </>
      ) : (
        <div
          className={`w-full h-full flex flex-col items-center justify-center gap-3 p-6 ${
            darkBackdrop
              ? 'bg-gradient-to-br from-[#101010] to-[#202124] text-[#C5C9CE]'
              : 'bg-gradient-to-br from-[#F3F4F5] to-[#E5E7EB] text-[#52525B]'
          }`}
        >
          <Headphones className="w-10 h-10 opacity-70" aria-hidden="true" />
          <span className="text-xs font-medium text-center">{alt}</span>
        </div>
      )}
    </div>
  );
};
