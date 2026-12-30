import { useId } from 'react';
import type { Listing } from '../types';

interface ListingArtworkProps {
  item: Listing;
  className?: string;
}

export function ListingArtwork({ item, className = '' }: ListingArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const goldId = `gold-${uid}`;
  const goldSoftId = `gold-soft-${uid}`;
  const ivoryId = `ivory-${uid}`;
  const title = item.title;

  const isLand = title.includes('ባዶ ቦታ') || (title.includes('ቦታ') && item.category === 'ቤት');
  const isBajaj = title.includes('ባጃጅ');
  const isPhone = title.includes('ስልክ') || title.includes('ሳምሰንግ') || title.includes('አይፎን');
  const isLaptop = title.includes('ላፕቶፕ') || title.includes('ኮምፒውተር');
  const isSofa = title.includes('ሶፋ') || title.includes('ወንበር');
  const isShop = title.includes('ሱቅ') || item.category === 'ሌሎች';
  const isCar = !isBajaj && (title.includes('ቶዮታ') || title.includes('መኪና') || title.includes('ተሽከርካሪ') || item.category === 'ተሽከርካሪ');
  const isHouse = !isLand && item.category === 'ቤት';

  return (
    <svg
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={item.category}
      className={`overflow-visible drop-shadow-[0_8px_18px_rgba(8,24,15,0.42)] ${className}`}
    >
      <defs>
        <linearGradient id={goldId} x1="16" y1="8" x2="104" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="46%" stopColor="#F0C860" />
          <stop offset="100%" stopColor="#B88626" />
        </linearGradient>
        <linearGradient id={goldSoftId} x1="20" y1="10" x2="100" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF6D6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#D4A33A" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={ivoryId} x1="20" y1="12" x2="96" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#ECE3C8" stopOpacity="0.86" />
        </linearGradient>
      </defs>

      {isLand ? (
        <g>
          {/* Isometric land plot */}
          <polygon
            points="60,24 102,44 60,64 18,44"
            fill={`url(#${goldSoftId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="60,31 89,44 60,57 31,44"
            stroke="#FFF4CC"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          {/* Corner survey beacons */}
          <circle cx="60" cy="24" r="3.2" fill={`url(#${ivoryId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <circle cx="102" cy="44" r="3.2" fill={`url(#${ivoryId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <circle cx="60" cy="64" r="3.2" fill={`url(#${ivoryId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <circle cx="18" cy="44" r="3.2" fill={`url(#${ivoryId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          {/* Center compass star */}
          <path
            d="M60 35L62.6 41.4L69 44L62.6 46.6L60 53L57.4 46.6L51 44L57.4 41.4L60 35Z"
            fill={`url(#${ivoryId})`}
          />
          {/* Pin marker floating */}
          <path
            d="M60 11C55.6 11 52 14.5 52 18.9C52 24.4 60 30.8 60 30.8C60 30.8 68 24.4 68 18.9C68 14.5 64.4 11 60 11Z"
            fill={`url(#${goldId})`}
          />
          <circle cx="60" cy="18.8" r="2.8" fill="#133D29" />
          {/* Ground measurement ticks */}
          <path d="M22 72H98M22 69V75M98 69V75" stroke={`url(#${goldId})`} strokeWidth="1.5" strokeOpacity="0.8" />
        </g>
      ) : isHouse ? (
        <g>
          {/* Radiant sun disc behind roof */}
          <circle cx="85" cy="24" r="9" fill={`url(#${goldSoftId})`} stroke={`url(#${goldId})`} strokeWidth="1.2" />
          {/* Main villa structure */}
          <rect
            x="26"
            y="40"
            width="68"
            height="34"
            rx="2.5"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          {/* Upper stepped terrace wing */}
          <rect
            x="38"
            y="29"
            width="44"
            height="14"
            rx="2"
            fill={`url(#${goldSoftId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2"
          />
          {/* Pitched luxury roof */}
          <path
            d="M18 42L60 14L102 42"
            stroke={`url(#${goldId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25 40L60 17.5L95 40"
            fill={`url(#${goldSoftId})`}
            opacity="0.7"
          />
          {/* Arched entryway */}
          <path
            d="M52 74V56C52 51.6 55.6 48 60 48C64.4 48 68 51.6 68 56V74"
            fill="#133D29"
            stroke={`url(#${goldId})`}
            strokeWidth="2"
          />
          <circle cx="64" cy="61.5" r="1.4" fill="#F5D882" />
          {/* Left & right lit windows */}
          <rect x="33" y="49" width="12" height="12" rx="1.8" fill="#184C33" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <path d="M39 49V61M33 55H45" stroke="#F5D882" strokeOpacity="0.65" strokeWidth="1" />
          <rect x="75" y="49" width="12" height="12" rx="1.8" fill="#184C33" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <path d="M81 49V61M75 55H87" stroke="#F5D882" strokeOpacity="0.65" strokeWidth="1" />
          {/* Upper dormer window */}
          <rect x="54" y="31" width="12" height="7" rx="1.2" fill="#184C33" stroke={`url(#${goldId})`} strokeWidth="1.3" />
          {/* Ground base plinth */}
          <line x1="16" y1="74" x2="104" y2="74" stroke={`url(#${goldId})`} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ) : isBajaj ? (
        <g>
          {/* Canopy curved top */}
          <path
            d="M28 52V36C28 24.5 37 18 52 18H74C82.5 18 89 23.5 91.5 32L95 45H28V52Z"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Gold roof trim */}
          <path d="M31 27C37 20.5 46 18 58 18H73C81 18 86.5 22 89.5 28" stroke={`url(#${goldId})`} strokeWidth="3.2" strokeLinecap="round" />
          {/* Open passenger cabin cutout */}
          <path
            d="M36 45V34C36 28.5 40.5 25 46 25H63V45H36Z"
            fill="#14402C"
            stroke={`url(#${goldId})`}
            strokeWidth="1.6"
          />
          {/* Front windshield */}
          <path
            d="M69 25H76C80.5 25 84.5 28 86 33L88.5 42H69V25Z"
            fill="#184C33"
            stroke={`url(#${goldId})`}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="74" y1="28" x2="78" y2="39" stroke="#FFF4CC" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          {/* Lower body chassis */}
          <path
            d="M22 50H98C101 50 103 52 103 55V59C103 61.5 101 63 98.5 63H26C23 63 21 61 21 58V53C21 51.3 21.5 50 22 50Z"
            fill={`url(#${goldId})`}
          />
          {/* Headlamp beam glow */}
          <circle cx="99.5" cy="54.5" r="2.6" fill="#FFFBE8" />
          {/* Three-wheeler front & rear wheels */}
          <circle cx="38" cy="64" r="9" fill="#102C1E" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          <circle cx="38" cy="64" r="3.4" fill={`url(#${ivoryId})`} />
          <circle cx="88" cy="64" r="9" fill="#102C1E" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          <circle cx="88" cy="64" r="3.4" fill={`url(#${ivoryId})`} />
          <line x1="16" y1="73.5" x2="104" y2="73.5" stroke={`url(#${goldId})`} strokeWidth="1.8" strokeOpacity="0.65" strokeLinecap="round" />
        </g>
      ) : isCar ? (
        <g>
          {/* Sleek sedan roofline & body */}
          <path
            d="M15 58V48C15 44.5 17.5 41.5 21 40.8L32 39L44 25.5C46.2 23 49.4 21.5 52.8 21.5H72.5C76.2 21.5 79.6 23.2 81.8 26.2L91 38.8L102 41.5C105.5 42.3 108 45.4 108 49V58C108 60.5 106 62.5 103.5 62.5H19.5C17 62.5 15 60.5 15 58Z"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Cabin glass greenhouse */}
          <path
            d="M36 39L46.5 27.5C48 26 50 25 52.2 25H61V39H36Z"
            fill="#14402C"
            stroke={`url(#${goldId})`}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M65 25H72C74.5 25 76.8 26.2 78.3 28.2L86 39H65V25Z"
            fill="#14402C"
            stroke={`url(#${goldId})`}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Subtle glass glint */}
          <line x1="48" y1="28.5" x2="43" y2="36.5" stroke="#FFF4CC" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
          {/* Beltline gold trim */}
          <path d="M22 48.5H98" stroke={`url(#${goldId})`} strokeWidth="1.6" strokeOpacity="0.85" />
          {/* Headlight & taillight */}
          <rect x="98" y="46.5" width="7.5" height="4" rx="1.5" fill="#FFF8DC" />
          <rect x="16" y="46" width="5" height="4.5" rx="1.2" fill="#D4A33A" />
          {/* Wheels */}
          <circle cx="35" cy="61.5" r="9.5" fill="#102C1E" stroke={`url(#${goldId})`} strokeWidth="2.5" />
          <circle cx="35" cy="61.5" r="4.2" fill={`url(#${ivoryId})`} />
          <circle cx="86" cy="61.5" r="9.5" fill="#102C1E" stroke={`url(#${goldId})`} strokeWidth="2.5" />
          <circle cx="86" cy="61.5" r="4.2" fill={`url(#${ivoryId})`} />
          {/* Road line */}
          <line x1="12" y1="72" x2="108" y2="72" stroke={`url(#${goldId})`} strokeWidth="1.8" strokeOpacity="0.6" strokeLinecap="round" />
        </g>
      ) : isPhone ? (
        <g>
          {/* Floating accent orbit */}
          <ellipse
            cx="60"
            cy="44"
            rx="34"
            ry="12"
            transform="rotate(-14 60 44)"
            stroke={`url(#${goldId})`}
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
          {/* Rear offset phone silhouette showing triple cameras */}
          <rect
            x="40"
            y="14"
            width="36"
            height="60"
            rx="7"
            fill={`url(#${goldSoftId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="1.8"
          />
          {/* Primary sleek flagship body */}
          <rect
            x="44"
            y="11"
            width="38"
            height="66"
            rx="7.5"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.4"
          />
          {/* Dark emerald glass display */}
          <rect x="48.5" y="16" width="29" height="53" rx="4" fill="#123A27" />
          {/* Subtle screen highlight */}
          <path d="M51 22L73 19V34L51 44V22Z" fill="#FFF4CC" fillOpacity="0.11" />
          {/* Camera island */}
          <circle cx="63" cy="19.5" r="1.4" fill="#F3D680" />
          {/* Triple rear lens motif floating right */}
          <g transform="translate(81, 20)">
            <circle cx="0" cy="0" r="3.6" fill="#133D29" stroke={`url(#${goldId})`} strokeWidth="1.5" />
            <circle cx="0" cy="9" r="3.6" fill="#133D29" stroke={`url(#${goldId})`} strokeWidth="1.5" />
            <circle cx="0" cy="18" r="3.6" fill="#133D29" stroke={`url(#${goldId})`} strokeWidth="1.5" />
            <circle cx="0" cy="0" r="1.1" fill="#FFF4CC" />
            <circle cx="0" cy="9" r="1.1" fill="#FFF4CC" />
            <circle cx="0" cy="18" r="1.1" fill="#FFF4CC" />
          </g>
          {/* Home bar */}
          <rect x="57" y="72" width="12" height="2" rx="1" fill="#B88626" />
        </g>
      ) : isLaptop ? (
        <g>
          {/* Display lid */}
          <rect
            x="24"
            y="18"
            width="72"
            height="43"
            rx="4.5"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.3"
          />
          {/* Inner dark emerald screen */}
          <rect x="29" y="23" width="62" height="33" rx="2.5" fill="#123A27" />
          {/* Abstract luminous dashboard lines on screen */}
          <rect x="35" y="29" width="22" height="4" rx="2" fill={`url(#${goldId})`} />
          <rect x="35" y="37" width="38" height="2.4" rx="1.2" fill="#FFF4CC" fillOpacity="0.45" />
          <rect x="35" y="43" width="30" height="2.4" rx="1.2" fill="#FFF4CC" fillOpacity="0.3" />
          <circle cx="79" cy="40" r="7" fill={`url(#${goldSoftId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <path d="M76 40L78.2 42.2L82.5 37.8" stroke="#FFF4CC" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Keyboard base deck */}
          <path
            d="M14 61H106L101 69.5C100 71 98.4 72 96.5 72H23.5C21.6 72 20 71 19 69.5L14 61Z"
            fill={`url(#${goldId})`}
          />
          <rect x="51" y="61" width="18" height="3" rx="1.5" fill="#123A27" fillOpacity="0.55" />
          {/* Camera dot */}
          <circle cx="60" cy="20.6" r="1.1" fill="#14402C" />
        </g>
      ) : isSofa ? (
        <g>
          {/* Plush arched backrest */}
          <path
            d="M26 43V31C26 25.5 30.5 21 36 21H84C89.5 21 94 25.5 94 31V43H26Z"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          {/* Tuft button lines */}
          <line x1="60" y1="22" x2="60" y2="42" stroke={`url(#${goldId})`} strokeWidth="1.4" strokeOpacity="0.6" />
          <circle cx="43" cy="31" r="1.8" fill={`url(#${goldId})`} />
          <circle cx="77" cy="31" r="1.8" fill={`url(#${goldId})`} />
          {/* Throw pillows */}
          <rect
            x="30"
            y="32"
            width="13"
            height="12"
            rx="3"
            transform="rotate(-8 30 32)"
            fill={`url(#${goldId})`}
          />
          <rect
            x="77"
            y="31"
            width="13"
            height="12"
            rx="3"
            transform="rotate(8 77 31)"
            fill={`url(#${goldId})`}
          />
          {/* Armrests & seat base */}
          <path
            d="M17 44C17 40.7 19.7 38 23 38H27V50H93V38H97C100.3 38 103 40.7 103 44V59C103 61.5 101 63.5 98.5 63.5H21.5C19 63.5 17 61.5 17 59V44Z"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Lower wooden/gold trim frame */}
          <rect x="21" y="55" width="78" height="8.5" rx="2" fill={`url(#${goldSoftId})`} stroke={`url(#${goldId})`} strokeWidth="1.5" />
          {/* Seat cushion seam */}
          <line x1="60" y1="45" x2="60" y2="55" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          {/* Tapered legs */}
          <path d="M26 64L23.5 72M94 64L96.5 72" stroke={`url(#${goldId})`} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      ) : isShop ? (
        <g>
          {/* Main storefront facade */}
          <rect
            x="22"
            y="32"
            width="76"
            height="41"
            rx="2"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          {/* Awning canopy */}
          <path
            d="M16 32L24 18H96L104 32Z"
            fill={`url(#${goldId})`}
            stroke="#FFF4CC"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Scalloped awning valance */}
          <path
            d="M16 32C16 36.4 20.5 39 25 39C29.5 39 33.5 36.4 33.5 32C33.5 36.4 37.5 39 42.2 39C47 39 51 36.4 51 32C51 36.4 55.2 39 60 39C64.8 39 69 36.4 69 32C69 36.4 73 39 77.8 39C82.5 39 86.5 36.4 86.5 32C86.5 36.4 90.5 39 95 39C99.5 39 104 36.4 104 32"
            fill={`url(#${goldId})`}
            stroke="#FFF4CC"
            strokeWidth="1.1"
          />
          {/* Canopy stripes */}
          <path d="M38 18L34 32M53 18L51 32M67 18L69 32M82 18L86 32" stroke="#133D29" strokeOpacity="0.28" strokeWidth="2.4" />
          {/* Boutique display windows */}
          <rect x="29" y="46" width="23" height="19" rx="2" fill="#14402C" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <line x1="33" y1="50" x2="39" y2="61" stroke="#FFF4CC" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
          {/* Double entrance door */}
          <rect x="59" y="46" width="28" height="27" rx="1.8" fill="#123A27" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="73" y1="46" x2="73" y2="73" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <circle cx="70" cy="59.5" r="1.3" fill="#F5D882" />
          <circle cx="76" cy="59.5" r="1.3" fill="#F5D882" />
          {/* Ground plinth */}
          <line x1="16" y1="73" x2="104" y2="73" stroke={`url(#${goldId})`} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {/* Luxury gift/parcel box fallback */}
          <rect
            x="28"
            y="34"
            width="64"
            height="38"
            rx="3.5"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          <rect
            x="23"
            y="24"
            width="74"
            height="12"
            rx="2.5"
            fill={`url(#${goldId})`}
          />
          <rect x="55" y="24" width="10" height="48" fill={`url(#${goldSoftId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <path
            d="M60 24C53 13 42 15 44 21C45.5 24 54 24 60 24ZM60 24C67 13 78 15 76 21C74.5 24 66 24 60 24Z"
            fill={`url(#${ivoryId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="1.8"
          />
        </g>
      )}
    </svg>
  );
}
