import type { BuyerWish, Category, ItemCategory, Listing, Order } from './types';

export const CATEGORIES: Category[] = ['ሁሉም', 'ቤት', 'መኪና', 'ያገለገለ ዕቃ', 'ሌሎች'];

export const ITEM_CATEGORIES: ItemCategory[] = ['ቤት', 'መኪና', 'ያገለገለ ዕቃ', 'ሌሎች'];

export const LOCATIONS: string[] = [
  'መሀል ከተማ',
  'ቀበሌ 01',
  'ቀበሌ 02',
  'አዲስ ሰፈር',
  'ሾንኮላ ሰፈር',
  'ዳላ ሰፈር',
];

export const CATEGORY_EMOJIS: Record<ItemCategory, string> = {
  ቤት: '🏠',
  መኪና: '🚗',
  'ያገለገለ ዕቃ': '🛋️',
  ሌሎች: '🏪',
};

export const CATEGORY_GRADIENTS: Record<ItemCategory, string> = {
  ቤት: 'from-emerald-800/15 via-amber-500/15 to-teal-700/15',
  መኪና: 'from-amber-600/20 via-emerald-700/15 to-stone-700/15',
  'ያገለገለ ዕቃ': 'from-teal-700/15 via-yellow-600/15 to-emerald-800/15',
  ሌሎች: 'from-amber-700/20 via-emerald-800/15 to-amber-500/15',
};

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 101,
    title: 'ባለ 3 ክፍል መኖሪያ ቤት',
    price: 2500000,
    category: 'ቤት',
    location: 'መሀል ከተማ',
    emoji: '🏠',
    condition: 'አዲስ የታደሰ • ካርታ ያለው',
    specs: '250 ካ.ሜ • 3 መኝታ • ሰፊ ሳሎንና ኩሽና',
    description:
      'ሰፊ ግቢ ያለው፣ ውሃና መብራት የተሟላለት፣ በአስፋልት ዳር የሚገኝ ንጹህ ባለ 3 ክፍል መኖሪያ ቤት። ለመኖሪያም ሆነ ለኢንቨስትመንት ተመራጭ።',
    sellerCode: 'ሻጭ #AW-882 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 102,
    title: 'ቶዮታ ቪትዝ 2008',
    price: 1400000,
    category: 'መኪና',
    location: 'ቀበሌ 01',
    emoji: '🚗',
    condition: 'ያገለገለ • ፍጹም ንጹህ',
    specs: 'አውቶማቲክ • 1.3L ቤንዚን • ኮድ 2',
    description:
      'አውቶማቲክ ማርሽ፣ ሞተሩ ፍጹም ያልተነካ፣ ቆዳ ወንበር እና አዲስ ጎማ ያለው የቤት መኪና። ምንም ዓይነት ግጭት የሌለበት።',
    sellerCode: 'ሻጭ #AW-419 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 103,
    title: 'የንግድ ሱቅ ቦታ',
    price: 1850000,
    category: 'ሌሎች',
    location: 'መሀል ከተማ',
    emoji: '🏪',
    condition: 'ለንግድ ዝግጁ • ህጋዊ ሰነድ',
    specs: 'ዋና መንገድ ዳር • 40 ካ.ሜ ስፋት',
    description:
      'ለገበያ ተስማሚ የሆነ ዋና መንገድ ዳር የሚገኝ ሰፊ የንግድ ሱቅ ቦታ፣ ህጋዊ ካርታ እና የንግድ ፈቃድ መስፈርት የሚያሟላ።',
    sellerCode: 'ሻጭ #AW-910 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 104,
    title: 'ባጃጅ ቲቪኤስ 2015',
    price: 420000,
    category: 'መኪና',
    location: 'ቀበሌ 02',
    emoji: '🛺',
    condition: 'በጥሩ ይዞታ ላይ ያለ',
    specs: 'TVS King • ታርጋ ያለው • ዝቅተኛ ኪ.ሜ',
    description:
      'በጥንቃቄ የተያዘ ቲቪኤስ ባጃጅ፣ ሞተሩ ድምጽ የሌለው፣ ጎማዎቹ አዲስ የተቀየሩ እና ለስራ ዝግጁ የሆነ።',
    sellerCode: 'ሻጭ #AW-214 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 105,
    title: 'ሳምሰንግ S23 ስልክ',
    price: 48000,
    category: 'ያገለገለ ዕቃ',
    location: 'አዲስ ሰፈር',
    emoji: '📱',
    condition: 'እንደ አዲስ • ከነ ካርቶኑ',
    specs: '256GB Storage • 8GB RAM • 5G',
    description:
      'ለጥቂት ወራት ብቻ በጥንቃቄ የተያዘ ኦሪጅናል Samsung Galaxy S23 ስልክ፤ ምንም ጭረት የሌለበት ከኦሪጅናል ቻርጀር ጋር።',
    sellerCode: 'ሻጭ #AW-673 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 106,
    title: 'ዘመናዊ ሶፋ ሙሉ ሰርቪስ',
    price: 65000,
    category: 'ያገለገለ ዕቃ',
    location: 'ሾንኮላ ሰፈር',
    emoji: '🛋️',
    condition: 'ንጹህ • ከነ ጠረጴዛው',
    specs: 'ባለ 7 መቀመጫ • የወይራ እንጨት',
    description:
      'ጠንካራ የወይራ እንጨት መሠረት ያለው ዘመናዊ L-Shape ሶፋ ከነ መሀል ጠረጴዛው እና ትራሶቹ።',
    sellerCode: 'ሻጭ #AW-305 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 107,
    title: '500 ካ.ሜ ባዶ ቦታ',
    price: 1200000,
    category: 'ቤት',
    location: 'አዲስ ሰፈር',
    emoji: '📐',
    condition: 'ህጋዊ ካርታ ያለው',
    specs: '500 ካሬ ሜትር • ለመኖሪያ ቤት',
    description:
      'በፍጥነት እያደገ ባለው አዲስ ሰፈር አካባቢ የሚገኝ 500 ካሬ ሜትር ሜዳማ ቦታ፤ መንገድና መብራት የቀረበለት።',
    sellerCode: 'ሻጭ #AW-512 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
  {
    id: 108,
    title: 'ላፕቶፕ HP Core i7',
    price: 52000,
    category: 'ያገለገለ ዕቃ',
    location: 'መሀል ከተማ',
    emoji: '💻',
    condition: 'በጣም ንጹህ • ፈጣን',
    specs: 'Core i7 11th Gen • 16GB RAM • 512GB SSD',
    description:
      'ለቢሮ ስራ፣ ለዲዛይን እና ለተማሪዎች ተስማሚ የሆነ HP EliteBook ላፕቶፕ፤ ባትሪው ከ5 ሰዓት በላይ የሚቆይ።',
    sellerCode: 'ሻጭ #AW-740 (ማንነቱ ስውር)',
    isUserPosted: false,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    orderId: 'ORD-741',
    itemId: 102,
    itemTitle: 'ቶዮታ ቪትዝ 2008',
    price: 1400000,
    commission: 28000,
    location: 'ቀበሌ 01',
    buyerName: 'አቶ ዳዊት በቀለ',
    buyerPhone: '0916-00-1122',
    note: 'ቅዳሜ ጠዋት መኪናውን ከባለሙያ ጋር ማየት እፈልጋለሁ',
    status: 'pending',
    timestamp: 'ዛሬ፣ 9:30 ጠዋት',
  },
];

export const INITIAL_BUYER_WISHES: BuyerWish[] = [
  {
    wishId: 'WSH-309',
    category: 'ቤት',
    description: 'ባለ 2 ክፍል የኪራይ ወይም የሚሸጥ ቤት',
    budget: 950000,
    note: 'ሾንኮላ ሰፈር ወይም መሀል ከተማ አካባቢ ቢሆን ይመረጣል',
    buyerName: 'አቶ ዳዊት በቀለ',
    buyerPhone: '0916-00-1122',
    status: 'pending',
    agentReply: '',
    timestamp: 'ዛሬ',
  },
];

export function formatBirr(amount: number): string {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US')} ብር`;
}
