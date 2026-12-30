import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { getListingImage } from '../data';
import type { Listing } from '../types';
import { ListingArtwork } from './ListingArtwork';

interface ListingMediaProps {
  item: Listing;
  aspectClass?: string;
  showVerifiedSeal?: boolean;
  className?: string;
}

export function ListingMedia({
  item,
  aspectClass = 'aspect-[4/3]',
  showVerifiedSeal = true,
  className = '',
}: ListingMediaProps) {
  const imageSrc = getListingImage(item.title);
  const [imgFailed, setImgFailed] = useState(false);
  const isDetail = aspectClass.includes('16/10');

  return (
    <div
      className={`relative w-full overflow-hidden ${aspectClass} luxury-emblem-canvas flex items-center justify-center ${className}`}
    >
      {imageSrc && !imgFailed ? (
        <>
          <img
            src={imageSrc}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          {/* Subtle inner champagne hairline border & bottom blend */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F34]/35 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-[6px] rounded-xl border border-[#F3D680]/18 pointer-events-none" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 luxury-emblem-glow pointer-events-none" />
          <div className="absolute inset-0 luxury-emblem-guilloche pointer-events-none" />
          <div className="absolute inset-[7px] rounded-xl border border-[#F3D680]/22 pointer-events-none" />
          <div
            className={`relative z-10 flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-[1.06] ${
              isDetail ? 'w-44 h-32 sm:w-52 sm:h-36' : 'w-[116px] h-[84px] sm:w-[132px] sm:h-[96px]'
            }`}
          >
            <div className="absolute inset-x-4 inset-y-2 rounded-full border border-[#F3D680]/25 bg-[#F3D680]/[0.06] pointer-events-none" />
            <ListingArtwork item={item} className="w-full h-full relative z-10" />
          </div>
        </>
      )}

      {/* Delicate bottom champagne hairline */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F3D680]/55 to-transparent pointer-events-none" />

      {showVerifiedSeal && (
        <span
          title="በኤጀንት የተረጋገጠ"
          className="w-6 h-6 rounded-full bg-[#082C30]/80 backdrop-blur-xs border border-[#F3D680]/75 text-[#F3D680] flex items-center justify-center shadow-sm absolute top-2.5 left-2.5 z-10"
        >
          <ShieldCheck className="w-3.5 h-3.5 stroke-[2]" />
        </span>
      )}
    </div>
  );
}
