import { ArrowUpLeft } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { formatBirr } from '../data';
import type { Listing } from '../types';
import { ListingMedia } from './ListingMedia';

interface ListingCardProps {
  item: Listing;
  onSelect: (item: Listing) => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>, item: Listing) => void;
}

export function ListingCard({ item, onSelect, onKeyDown }: ListingCardProps) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => onKeyDown(e, item)}
      className="luxury-card rounded-2xl overflow-hidden cursor-pointer flex flex-col justify-between group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89D3C]"
    >
      <div>
        <ListingMedia item={item} aspectClass="aspect-[4/3]" />

        <div className="px-3 pt-2.5 pb-2">
          <p className="text-[10.5px] font-medium text-[#162E21]/58 truncate">
            {item.location}
            <span className="mx-1.5 text-[#C89D3C]" aria-hidden="true">
              ·
            </span>
            {item.category}
          </p>
          <h3 className="text-[13.5px] sm:text-[14px] font-extrabold text-[#12261B] leading-snug line-clamp-1 mt-0.5">
            {item.title}
          </h3>
        </div>
      </div>

      <div className="px-3 pb-2.5 pt-2 border-t border-[#C89D3C]/22 flex items-center justify-between gap-2">
        <p className="text-[14px] sm:text-[15px] font-extrabold text-[#1A472E] tracking-tight tabular-nums truncate">
          {formatBirr(item.price)}
        </p>
        <span className="text-[#9A7420] group-hover:text-[#12261B] transition-colors shrink-0 inline-flex items-center gap-0.5 text-[11px] font-bold">
          <span>ዝርዝር</span>
          <ArrowUpLeft className="w-3.5 h-3.5 stroke-[2.2]" />
        </span>
      </div>
    </article>
  );
}
