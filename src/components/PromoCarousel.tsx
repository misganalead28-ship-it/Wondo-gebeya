import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import type { Category } from '../types';

export interface PromoSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  imageAlt: string;
  action:
    | { type: 'category'; category: Category }
    | { type: 'wishlist' }
    | { type: 'seller' };
}

const SLIDES: PromoSlide[] = [
  {
    id: 'real-estate',
    title: 'ህጋዊ ካርታ ያላቸው ቤቶችና ቦታዎች',
    subtitle: 'በአለታ ወንዶ ምርጥ ሰፈሮች — በኤጀንት የተረጋገጠ',
    cta: 'ቤቶችን ይመልከቱ',
    image: '/src/assets/images/house_blue_emerald_1798621109163.jpg',
    imageAlt: 'ዘመናዊ መኖሪያ ቤት',
    action: { type: 'category', category: 'ቤት' },
  },
  {
    id: 'vehicles',
    title: 'ንጹህ ተሽከርካሪ እና ባጃጅ',
    subtitle: 'ከታማኝ ሻጮች ጋር በስውር ይገበያዩ',
    cta: 'ተሽከርካሪዎችን ይመልከቱ',
    image: '/src/assets/images/car_blue_emerald_1798621109027.jpg',
    imageAlt: 'ቶዮታ ቪትዝ ተሽከርካሪ',
    action: { type: 'category', category: 'ተሽከርካሪ' },
  },
  {
    id: 'sell-anonymous',
    title: 'ዕቃዎን በስውር ይለጥፉና ይሽጡ',
    subtitle: 'ማንነትዎ ሳይታይ በታማኝ ኤጀንት እንገናኛለን',
    cta: 'አሁን ይለጥፉ',
    image: '/src/assets/images/shop_blue_emerald_1798621110033.jpg',
    imageAlt: 'የንግድ ሱቅ ቦታ',
    action: { type: 'seller' },
  },
  {
    id: 'electronics',
    title: 'ስልክ፣ ላፕቶፕ እና የቤት ዕቃዎች',
    subtitle: 'የሚፈልጉትን ካጡ ፍላጎትዎን ያስቀምጡ',
    cta: 'ዕቃዎችን ይመልከቱ',
    image: '/src/assets/images/phone_blue_emerald_1798621110180.jpg',
    imageAlt: 'ሳምሰንግ ስማርት ስልክ',
    action: { type: 'category', category: 'ያገለገሉ ዕቃዎች' },
  },
];

interface PromoCarouselProps {
  onSelectCategory: (category: Category) => void;
  onOpenWishlist: () => void;
  onSwitchToSeller: () => void;
}

export function PromoCarousel({
  onSelectCategory,
  onOpenWishlist,
  onSwitchToSeller,
}: PromoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = SLIDES.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(goNext, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, goNext]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;

    if (startX !== null && endX !== null) {
      const delta = endX - startX;
      if (Math.abs(delta) > 40) {
        if (delta < 0) goNext();
        else goPrev();
      }
    }
    setIsPaused(false);
  };

  const handleSlideAction = (action: PromoSlide['action']) => {
    if (action.type === 'category') {
      onSelectCategory(action.category);
    } else if (action.type === 'wishlist') {
      onOpenWishlist();
    } else {
      onSwitchToSeller();
    }
  };

  return (
    <section
      aria-label="የገበያ ማስታወቂያዎች"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative mb-3 rounded-[20px] overflow-hidden border border-[#A5F0FA]/65 bg-gradient-to-r from-[#0E8394] via-[#1AA4B5] to-[#0E7488] shadow-[0_12px_28px_-12px_rgba(14,131,148,0.52),inset_0_1px_0_rgba(255,255,255,0.52)] group select-none"
    >
      {/* Radiant top light sheen */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_16%_0%,rgba(255,250,224,0.28)_0%,transparent_60%)] pointer-events-none" />

      {/* Slim Slides Track */}
      <div
        className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} / ${total}`}
            className="w-full shrink-0 relative h-[82px] sm:h-[96px] flex items-center"
          >
            {/* Feathered Blue-Emerald 3D Product Render on Right */}
            <div className="absolute inset-y-0 right-0 w-[44%] sm:w-[38%] overflow-hidden pointer-events-none">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center brightness-110 saturate-110"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1390A1] via-[#1390A1]/45 to-transparent" />
            </div>

            {/* Slide Copy & Compact Gold CTA */}
            <div className="relative z-10 px-3.5 sm:px-5 py-2 max-w-[70%] sm:max-w-[66%] flex flex-col justify-center">
              <h3 className="text-[13px] sm:text-[16.5px] font-extrabold text-white leading-tight line-clamp-1 drop-shadow-[0_1px_2px_rgba(6,44,53,0.35)]">
                {slide.title}
              </h3>
              <p className="hidden sm:block text-[11px] text-white/90 font-medium mt-0.5 line-clamp-1">
                {slide.subtitle}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSlideAction(slide.action)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-extrabold bg-gradient-to-r from-[#FFF1B8] via-[#F4D06F] to-[#E2B241] text-[#072930] shadow-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{slide.cta}</span>
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slim Glass Indicator Dots (visible on all screen sizes) */}
      <div className="absolute top-2.5 right-3 sm:right-4 z-20 flex items-center gap-1 bg-[#064A55]/40 backdrop-blur-xs px-1.5 py-1 rounded-full">
        {SLIDES.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={`dot-${slide.id}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`ማስታወቂያ ${idx + 1}`}
              aria-current={active ? 'true' : undefined}
              className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                active ? 'w-3.5 bg-[#FBE8A6]' : 'w-1 bg-white/55 hover:bg-white/90'
              }`}
            />
          );
        })}
      </div>

      {/* Slim Glass Prev / Next Arrows (desktop hover) */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="ቀዳሚ ማስታወቂያ"
        className="hidden sm:flex absolute left-1.5 top-[40%] -translate-y-1/2 z-20 w-6 h-6 rounded-full items-center justify-center bg-white/25 hover:bg-white/40 border border-white/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="ቀጣይ ማስታወቂያ"
        className="hidden sm:flex absolute right-1.5 top-[40%] -translate-y-1/2 z-20 w-6 h-6 rounded-full items-center justify-center bg-white/25 hover:bg-white/40 border border-white/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>

      {/* Always-Visible Slim Contact Info & Indicator Strip */}
      <div className="relative z-20 border-t border-white/28 bg-[#095966]/42 backdrop-blur-md px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-white">
        <div className="flex items-center gap-x-1.5 gap-y-0.5 flex-wrap min-w-0">
          <span className="inline-flex items-center gap-1 font-bold text-[#FBE8A6] shrink-0">
            <Phone className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
            <span>ለበለጠ መረጃ</span>
          </span>
          <a
            href="tel:0911959146"
            className="font-extrabold tracking-tight tabular-nums hover:text-[#FBE8A6] underline-offset-2 hover:underline transition-colors"
          >
            0911959146
          </a>
          <span className="text-white/55">/</span>
          <a
            href="tel:0915866263"
            className="font-extrabold tracking-tight tabular-nums hover:text-[#FBE8A6] underline-offset-2 hover:underline transition-colors"
          >
            0915866263
          </a>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="inline-flex items-center gap-0.5 font-bold text-white/95 whitespace-nowrap">
            <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FBE8A6] shrink-0" />
            <span>አለታ ወንዶ</span>
          </span>
        </div>
      </div>
    </section>
  );
}
