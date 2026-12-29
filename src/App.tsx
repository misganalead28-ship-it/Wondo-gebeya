import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  CATEGORY_EMOJIS,
  CATEGORY_GRADIENTS,
  INITIAL_BUYER_WISHES,
  INITIAL_LISTINGS,
  INITIAL_ORDERS,
  ITEM_CATEGORIES,
  LOCATIONS,
  formatBirr,
} from './data';
import type {
  AgentSubTab,
  BottomTab,
  BuyerWish,
  Category,
  ItemCategory,
  Listing,
  Order,
  Role,
  ToastState,
} from './types';

const LISTINGS_STORAGE_KEY = 'aleta_wondo_listings_v2';
const ORDERS_STORAGE_KEY = 'aleta_wondo_orders_v2';
const WISHES_STORAGE_KEY = 'aleta_wondo_wishes_v2';
const AGENT_AUTH_STORAGE_KEY = 'aleta_wondo_agent_auth_v1';

interface AgentAuthRecord {
  label: string;
  hash: string;
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadAgentAuth(): AgentAuthRecord | null {
  try {
    const raw = window.localStorage.getItem(AGENT_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AgentAuthRecord>;
    if (typeof parsed.hash === 'string' && typeof parsed.label === 'string') {
      return { label: parsed.label, hash: parsed.hash };
    }
    return null;
  } catch {
    return null;
  }
}

async function hashAgentCode(code: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`aleta-wondo-agent::${code}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export default function App() {
  const [listings, setListings] = useState<Listing[]>(() =>
    loadStored<Listing[]>(LISTINGS_STORAGE_KEY, INITIAL_LISTINGS),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStored<Order[]>(ORDERS_STORAGE_KEY, INITIAL_ORDERS),
  );
  const [buyerWishes, setBuyerWishes] = useState<BuyerWish[]>(() =>
    loadStored<BuyerWish[]>(WISHES_STORAGE_KEY, INITIAL_BUYER_WISHES),
  );

  const [currentRole, setCurrentRole] = useState<Role>('buyer');
  const [currentBottomTab, setCurrentBottomTab] = useState<BottomTab>('market');
  const [currentCategory, setCurrentCategory] = useState<Category>('ሁሉም');
  const [currentAgentSubTab, setCurrentAgentSubTab] = useState<AgentSubTab>('deals');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal 0: Item Detail Drawer
  const [activeDetailItem, setActiveDetailItem] = useState<Listing | null>(null);
  const [askAgentOpen, setAskAgentOpen] = useState(false);
  const [agentQuickQuestion, setAgentQuickQuestion] = useState('');
  const quickQuestionInputRef = useRef<HTMLInputElement | null>(null);

  // Modal 1: Direct Buy Request Modal
  const [selectedItemForOrder, setSelectedItemForOrder] = useState<Listing | null>(null);
  const [buyerName, setBuyerName] = useState('አቶ ዳዊት በቀለ');
  const [buyerPhone, setBuyerPhone] = useState('0916-00-1122');
  const [buyerNote, setBuyerNote] = useState('');

  // Modal 2: Clean Buyer Wishlist Modal ("ፍላጎት ማስቀመጫ")
  const [wishlistModalOpen, setWishlistModalOpen] = useState(false);
  const [wishCategory, setWishCategory] = useState<ItemCategory>('ቤት');
  const [wishDescription, setWishDescription] = useState('');
  const [wishBudget, setWishBudget] = useState('');
  const [wishNote, setWishNote] = useState('');

  // Seller form state
  const [itemCategory, setItemCategory] = useState<ItemCategory>('ቤት');
  const [itemPrice, setItemPrice] = useState('');
  const [itemTitle, setItemTitle] = useState('');
  const [itemLocation, setItemLocation] = useState<string>(LOCATIONS[0]);
  const [sellerPhone, setSellerPhone] = useState('0916-44-5566');
  const [itemDesc, setItemDesc] = useState('');

  // Toast notification state
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: 'መልዕክት',
    isGold: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  // Agent-only access state (locked by default on every load)
  const [agentAuth, setAgentAuth] = useState<AgentAuthRecord | null>(() => loadAgentAuth());
  const [isAgentUnlocked, setIsAgentUnlocked] = useState(false);
  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [agentInputLabel, setAgentInputLabel] = useState('AW-04');
  const [agentInputCode, setAgentInputCode] = useState('');
  const [agentInputConfirmCode, setAgentInputConfirmCode] = useState('');
  const [agentAuthError, setAgentAuthError] = useState('');
  const [isAgentSubmitting, setIsAgentSubmitting] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LISTINGS_STORAGE_KEY, JSON.stringify(listings));
    } catch {
      // Ignore storage quota errors
    }
  }, [listings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(buyerWishes));
    } catch {
      // Ignore storage quota errors
    }
  }, [buyerWishes]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (askAgentOpen) {
      quickQuestionInputRef.current?.focus();
    }
  }, [askAgentOpen]);

  function showToast(message: string, isGold = false) {
    setToast({ visible: true, message, isGold });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      const matchesCat = currentCategory === 'ሁሉም' || item.category === currentCategory;
      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [listings, currentCategory, searchQuery]);

  const userListings = useMemo(
    () => listings.filter((item) => item.isUserPosted),
    [listings],
  );

  const totalBadgeCount = orders.length + buyerWishes.length;

  const totalCommission = useMemo(() => {
    const dealsCommission = orders
      .filter((o) => o.status === 'verified')
      .reduce((sum, o) => sum + o.commission, 0);
    const wishesCommission = buyerWishes
      .filter((w) => w.status === 'matched')
      .reduce((sum, w) => sum + Math.round(w.budget * 0.02), 0);
    return dealsCommission + wishesCommission;
  }, [orders, buyerWishes]);

  const pendingTotal = useMemo(
    () =>
      orders.filter((o) => o.status === 'pending').length +
      buyerWishes.filter((w) => w.status === 'pending').length,
    [orders, buyerWishes],
  );

  const roleStatus = useMemo(() => {
    if (currentRole === 'seller') {
      return {
        icon: 'fa-solid fa-store text-[11px]',
        text: 'የሻጭ ሁነታ — ንብረትዎን ይለጥፉ፤ ስልክ ቁጥርዎ ከህዝብ ስውር ይሆናል',
      };
    }
    if (currentRole === 'agent') {
      return {
        icon: 'fa-solid fa-certificate text-[11px]',
        text: 'የተረጋገጠ ኤጀንት ሁነታ — ገዢና ሻጭን በማገናኘት የ2% ኮሚሽን ያግኙ',
      };
    }
    return {
      icon: 'fa-solid fa-user-secret text-[11px]',
      text: 'ማንነትዎ ስውር ነው — ግብይቱ በተረጋገጠ ኤጀንት በኩል ይፈጸማል',
    };
  }, [currentRole]);

  // Item Detail Modal handlers
  function openDetailModal(item: Listing) {
    setActiveDetailItem(item);
    setAskAgentOpen(false);
    setAgentQuickQuestion('');
  }

  function closeDetailModal() {
    setActiveDetailItem(null);
    setAskAgentOpen(false);
    setAgentQuickQuestion('');
  }

  function handleCardKeyDown(e: KeyboardEvent<HTMLElement>, item: Listing) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openDetailModal(item);
    }
  }

  function submitQuickAgentQuestion() {
    if (!activeDetailItem) return;
    const question = agentQuickQuestion.trim();
    if (!question) {
      showToast('እባክዎ መጀመሪያ ጥያቄዎን ይጻፉ!');
      return;
    }

    const newInquiry: Order = {
      orderId: `INQ-${Math.floor(100 + Math.random() * 900)}`,
      itemId: activeDetailItem.id,
      itemTitle: activeDetailItem.title,
      price: activeDetailItem.price,
      commission: Math.round(activeDetailItem.price * 0.02),
      location: activeDetailItem.location,
      buyerName: 'አቶ ዳዊት በቀለ',
      buyerPhone: '0916-00-1122',
      note: `ጥያቄ ለኤጀንት፦ ${question}`,
      status: 'pending',
      timestamp: 'አሁን',
    };

    setOrders((prev) => [newInquiry, ...prev]);
    closeDetailModal();
    showToast('ጥያቄዎ ለተረጋገጠ ኤጀንት ተልኳል!', true);
  }

  // Direct Buy Order Modal handlers
  function openOrderModal(item: Listing) {
    setSelectedItemForOrder(item);
  }

  function closeOrderModal() {
    setSelectedItemForOrder(null);
  }

  function submitBuyerOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedItemForOrder) return;

    const cleanName = buyerName.trim();
    const cleanPhone = buyerPhone.trim();
    const cleanNote = buyerNote.trim() || 'በአካል ለማየት እና ለመደራደር ዝግጁ ነኝ';

    const newOrder: Order = {
      orderId: `ORD-${Math.floor(100 + Math.random() * 900)}`,
      itemId: selectedItemForOrder.id,
      itemTitle: selectedItemForOrder.title,
      price: selectedItemForOrder.price,
      commission: Math.round(selectedItemForOrder.price * 0.02),
      location: selectedItemForOrder.location,
      buyerName: cleanName,
      buyerPhone: cleanPhone,
      note: cleanNote,
      status: 'pending',
      timestamp: 'አሁን',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedItemForOrder(null);
    setBuyerNote('');
    showToast('የግዢ ጥያቄዎ ለኤጀንቱ ተልኳል!');
    setCurrentBottomTab('orders');
  }

  // Clean Wishlist Modal handlers
  function openWishlistModal(prefillText = '') {
    setWishDescription(prefillText);
    if (currentCategory !== 'ሁሉም') {
      setWishCategory(currentCategory);
    }
    setWishlistModalOpen(true);
  }

  function closeWishlistModal() {
    setWishlistModalOpen(false);
  }

  function submitBuyerWish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsedBudget = parseInt(wishBudget, 10);
    if (!wishDescription.trim() || Number.isNaN(parsedBudget) || parsedBudget < 1) return;

    const newWish: BuyerWish = {
      wishId: `WSH-${Math.floor(100 + Math.random() * 900)}`,
      category: wishCategory,
      description: wishDescription.trim(),
      budget: parsedBudget,
      note: wishNote.trim(),
      buyerName: 'አቶ ዳዊት በቀለ',
      buyerPhone: '0916-00-1122',
      status: 'pending',
      agentReply: '',
      timestamp: 'አሁን',
    };

    setBuyerWishes((prev) => [newWish, ...prev]);
    setWishlistModalOpen(false);
    setWishDescription('');
    setWishBudget('');
    setWishNote('');
    showToast('ፍላጎትዎ ተመዝግቧል! ኤጀንቶች አፈላልገው ያሳውቁዎታል።', true);
    setCurrentBottomTab('orders');
  }

  // Seller handler
  function handlePostItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsedPrice = parseInt(itemPrice, 10);
    if (!itemTitle.trim() || Number.isNaN(parsedPrice) || parsedPrice < 1) return;

    const newItem: Listing = {
      id: Date.now(),
      title: itemTitle.trim(),
      price: parsedPrice,
      category: itemCategory,
      location: itemLocation,
      emoji: CATEGORY_EMOJIS[itemCategory] || '📦',
      condition: 'በሻጭ የቀረበ • በኤጀንት የሚረጋገጥ',
      specs: `${itemCategory} • ${itemLocation}`,
      description: itemDesc.trim() || 'በጥሩ ሁኔታ ላይ የሚገኝ፣ በኤጀንት በኩል ለሽያጭ የቀረበ።',
      sellerCode: 'ሻጭ #AW-NEW (እርስዎ - ማንነቱ ስውር)',
      isUserPosted: true,
    };

    setListings((prev) => [newItem, ...prev]);
    setItemCategory('ቤት');
    setItemPrice('');
    setItemTitle('');
    setItemLocation(LOCATIONS[0]);
    setSellerPhone('0916-44-5566');
    setItemDesc('');
    showToast('ዕቃዎ በተሳካ ሁኔታ ገበያ ላይ ወጥቷል!');
  }

  // Agent handlers
  function approveDealByAgent(orderId: string) {
    setOrders((prev) =>
      prev.map((order) => (order.orderId === orderId ? { ...order, status: 'verified' } : order)),
    );
    showToast(`ትዕዛዝ #${orderId} ተረጋግጧል! ኮሚሽንዎ ተመዝግቧል።`, true);
  }

  function matchWishByAgent(wishId: string) {
    setBuyerWishes((prev) =>
      prev.map((wish) =>
        wish.wishId === wishId
          ? {
              ...wish,
              status: 'matched',
              agentReply:
                'የሚፈልጉት ዓይነት ዕቃ አለታ ወንዶ ውስጥ ተገኝቷል! በአካል ለማየት ኤጀንቱን ያግኙ (0911-22-3344)።',
            }
          : wish,
      ),
    );
    showToast(`ለፍላጎት #${wishId} ምላሽ ተልኳል! ገዢው እንዲያውቀው ተደርጓል።`, true);
  }

  function openAgentAccessModal() {
    setAgentAuthError('');
    setAgentInputCode('');
    setAgentInputConfirmCode('');
    if (agentAuth) {
      setAgentInputLabel(agentAuth.label);
    }
    setAgentModalOpen(true);
  }

  function closeAgentAccessModal() {
    setAgentModalOpen(false);
    setAgentAuthError('');
    setAgentInputCode('');
    setAgentInputConfirmCode('');
  }

  function lockAgentPortal() {
    setIsAgentUnlocked(false);
    setCurrentRole('buyer');
    showToast('የኤጀንት ክፍል ተዘግቷል');
  }

  async function handleAgentAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAgentAuthError('');

    const trimmedCode = agentInputCode.trim();
    if (trimmedCode.length < 4) {
      setAgentAuthError('የሚስጥር ኮዱ ቢያንስ 4 ቁጥር ወይም ፊደል መሆን አለበት።');
      return;
    }

    setIsAgentSubmitting(true);
    try {
      const codeHash = await hashAgentCode(trimmedCode);

      if (!agentAuth) {
        if (trimmedCode !== agentInputConfirmCode.trim()) {
          setAgentAuthError('ሁለቱ የሚስጥር ኮዶች አይመሳሰሉም።');
          return;
        }
        const cleanLabel = agentInputLabel.trim().replace(/^#/, '') || 'AW-04';
        const record: AgentAuthRecord = { label: cleanLabel, hash: codeHash };
        try {
          window.localStorage.setItem(AGENT_AUTH_STORAGE_KEY, JSON.stringify(record));
        } catch {
          // Ignore storage quota errors
        }
        setAgentAuth(record);
        setIsAgentUnlocked(true);
        setCurrentRole('agent');
        closeAgentAccessModal();
        showToast('የኤጀንት ኮድዎ ተቀምጧል! ወደ ኤጀንት ክፍል ገብተዋል።', true);
      } else {
        if (codeHash !== agentAuth.hash) {
          setAgentAuthError('ያስገቡት የሚስጥር ኮድ ትክክል አይደለም።');
          return;
        }
        setIsAgentUnlocked(true);
        setCurrentRole('agent');
        closeAgentAccessModal();
        showToast('ወደ ኤጀንት ክፍል በተሳካ ሁኔታ ገብተዋል!', true);
      }
    } catch {
      setAgentAuthError('መግባት አልተቻለም። እባክዎ እንደገና ይሞክሩ።');
    } finally {
      setIsAgentSubmitting(false);
    }
  }

  return (
    <div className="font-sans antialiased min-h-screen flex flex-col justify-between pb-24">
      {/* Mobile-First App Container */}
      <div className="w-full max-w-md mx-auto min-h-screen flex flex-col relative">
        {/* STICKY GLASS HEADER & 3-WAY ROLE SWITCHER */}
        <header className="sticky top-0 z-30 glass-panel rounded-b-3xl px-4 pt-4 pb-3.5 mx-1.5 mt-1.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-11 h-11 rounded-2xl bg-[#F6F2E6] border border-birr-gold/40 shadow-2xs overflow-hidden shrink-0">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_51d8d5e916fff7a5_1f7d18f7.jpeg"
                  alt="አለታ ወንዶ ኦንላይን ማርኬት ሎጎ"
                  className="aw-logo-mark-img"
                />
              </div>
              <h1 className="text-[17px] font-extrabold text-birr-ink tracking-tight leading-tight min-w-0">
                አለታ ወንዶ ኦንላይን ማርኬት
              </h1>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-birr-forest/15 text-birr-forest border border-birr-forest/25">
                <span className="w-1.5 h-1.5 rounded-full bg-birr-forest animate-pulse"></span>
                አለታ ወንዶ
              </span>
              <button
                type="button"
                onClick={isAgentUnlocked ? lockAgentPortal : openAgentAccessModal}
                aria-label={isAgentUnlocked ? 'የኤጀንት ክፍል ዝጋ' : 'የኤጀንት መግቢያ'}
                title={isAgentUnlocked ? 'የኤጀንት ክፍል ዝጋ' : 'የኤጀንት መግቢያ'}
                className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                  isAgentUnlocked
                    ? 'bg-birr-forest/15 border-birr-forest/35 text-birr-forest hover:bg-birr-forest/25'
                    : 'bg-white/55 border-birr-gold/30 text-birr-ink/50 hover:text-birr-forest hover:bg-white'
                }`}
              >
                <i
                  className={`fa-solid ${isAgentUnlocked ? 'fa-lock-open' : 'fa-lock'} text-[10px]`}
                ></i>
              </button>
            </div>
          </div>
          <p className="text-xs text-birr-ink/75 mt-1 flex items-center gap-1.5 font-semibold">
            <i className="fa-solid fa-shield-halved text-birr-forest shrink-0"></i>
            <span>ታማኝ የአካባቢ ገበያ • ማንነቱ ስውር ግብይት</span>
          </p>

          {/* Role Switcher (ገዢ / ሻጭ — ኤጀንት visible ONLY when unlocked by agent) */}
          <div
            className={`grid ${isAgentUnlocked ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 mt-3 bg-birr-ink/10 backdrop-blur-md p-1 rounded-2xl border border-white/60`}
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={currentRole === 'buyer'}
              onClick={() => setCurrentRole('buyer')}
              id="role-btn-buyer"
              className={`role-tab py-2.5 px-2 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                currentRole === 'buyer'
                  ? 'font-extrabold bg-birr-ink text-white shadow-sm'
                  : 'font-bold text-birr-ink hover:bg-white/50'
              }`}
            >
              <i className="fa-solid fa-bag-shopping text-xs text-birr-goldBright"></i>
              <span>ገዢ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentRole === 'seller'}
              onClick={() => setCurrentRole('seller')}
              id="role-btn-seller"
              className={`role-tab py-2.5 px-2 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                currentRole === 'seller'
                  ? 'font-extrabold bg-birr-ink text-white shadow-sm'
                  : 'font-bold text-birr-ink hover:bg-white/50'
              }`}
            >
              <i className="fa-solid fa-store text-xs text-birr-forest"></i>
              <span>ሻጭ</span>
            </button>
            {isAgentUnlocked && (
              <button
                type="button"
                role="tab"
                aria-selected={currentRole === 'agent'}
                onClick={() => setCurrentRole('agent')}
                id="role-btn-agent"
                className={`role-tab py-2.5 px-2 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentRole === 'agent'
                    ? 'font-extrabold bg-birr-ink text-white shadow-sm'
                    : 'font-bold text-birr-ink hover:bg-white/50'
                }`}
              >
                <i className="fa-solid fa-user-tie text-xs text-birr-gold"></i>
                <span>ኤጀንት</span>
              </button>
            )}
          </div>

          {/* Dynamic Compact Role Privacy & Verification Status Pill */}
          <div className="mt-2.5 bg-white/60 backdrop-blur-md border border-birr-gold/40 rounded-2xl px-3 py-2 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-birr-gold/25 border border-birr-gold/50 flex items-center justify-center text-birr-ink shrink-0">
              <i id="role-status-icon" className={roleStatus.icon}></i>
            </span>
            <p id="role-status-text" className="text-[11px] font-bold text-birr-ink leading-snug">
              {roleStatus.text}
            </p>
          </div>
        </header>

        {/* Non-Intrusive Toast Notification */}
        <div
          id="toast-container"
          aria-live="polite"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm pointer-events-none transition-all duration-300 ${
            toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
        >
          <div className="glass-dark-ink text-white px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-semibold">
            <i
              id="toast-icon"
              className={
                toast.isGold
                  ? 'fa-solid fa-sparkles text-birr-goldBright text-base'
                  : 'fa-solid fa-circle-check text-birr-goldBright text-base'
              }
            ></i>
            <span id="toast-message">{toast.message}</span>
          </div>
        </div>

        {/* MAIN WORKSPACE AREA */}
        <main className="flex-1 px-4 pt-3.5 pb-6">
          {/* VIEW 1: BUYER WORKSPACE (ገዢ) */}
          {currentRole === 'buyer' && (
            <section id="view-buyer" className="fade-in">
              {/* Sub-view A: Marketplace Feed (ገበያ) */}
              {currentBottomTab === 'market' && (
                <div id="buyer-tab-market">
                  <div className="flex items-center justify-between mb-2.5">
                    <h2 className="text-lg font-extrabold text-birr-ink">ገበያ</h2>
                    <span
                      id="listing-count"
                      className="text-xs font-bold text-birr-forest bg-white/65 backdrop-blur-xs px-2.5 py-1 rounded-full border border-birr-gold/30"
                    >
                      {filteredListings.length} ዕቃዎች
                    </span>
                  </div>

                  {/* Search Input */}
                  <div className="relative mb-3">
                    <i className="fa-solid fa-magnifying-glass absolute right-3.5 top-1/2 -translate-y-1/2 text-birr-forest/75 text-sm"></i>
                    <input
                      type="text"
                      id="search-input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ገበያ ውስጥ ይፈልጉ... (ለምሳሌ፡ ቤት፣ ቪትዝ፣ ባጃጅ)"
                      className="w-full glass-input rounded-2xl py-3 pr-10 pl-4 text-sm text-birr-ink placeholder-birr-ink/50 focus:outline-none focus:border-birr-forest focus:ring-2 focus:ring-birr-forest/20 transition-all"
                    />
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
                    {CATEGORIES.map((category) => {
                      const isActive = currentCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setCurrentCategory(category)}
                          className={`cat-pill shrink-0 px-4 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                            isActive
                              ? 'active font-extrabold bg-birr-ink text-white border border-birr-ink shadow-xs'
                              : 'font-bold text-birr-ink glass-pill-inactive hover:border-birr-forest'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact 2-Column Marketplace Grid */}
                  <div id="marketplace-grid" className="grid grid-cols-2 gap-3">
                    {filteredListings.length === 0 ? (
                      <div className="col-span-2 glass-card rounded-3xl overflow-hidden fade-in">
                        <div className="birr-security-ribbon"></div>
                        <div className="p-6 text-center">
                          <div className="w-12 h-12 rounded-2xl bg-birr-gold/25 border border-birr-gold/45 text-birr-ink flex items-center justify-center mx-auto mb-3">
                            <i className="fa-solid fa-wand-magic-sparkles text-lg text-birr-forest"></i>
                          </div>
                          <h3 className="text-base font-extrabold text-birr-ink">
                            የፈለጉት ዕቃ ገበያ ውስጥ አልተገኘም?
                          </h3>
                          <p className="text-xs text-birr-ink/80 mt-1.5 leading-relaxed max-w-xs mx-auto">
                            ፍላጎትዎን እዚህ ያስቀምጡ — ኤጀንቶች አፈላልገው ያገናኙዎታል።
                          </p>
                          <button
                            type="button"
                            onClick={() => openWishlistModal(searchQuery.trim())}
                            className="mt-4 w-full bg-gradient-to-r from-birr-ink to-birr-forest hover:brightness-110 text-white font-extrabold py-3.5 px-4 rounded-2xl text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <i className="fa-solid fa-plus text-birr-goldBright"></i>
                            <span>ፍላጎቴን አስቀምጥ</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      filteredListings.map((item) => {
                        const grad =
                          CATEGORY_GRADIENTS[item.category] ||
                          'from-birr-forest/15 via-birr-gold/15 to-birr-sage/15';
                        return (
                          <article
                            key={item.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => openDetailModal(item)}
                            onKeyDown={(e) => handleCardKeyDown(e, item)}
                            className="glass-card rounded-2xl overflow-hidden cursor-pointer active:scale-[0.98] flex flex-col justify-between group"
                          >
                            <div>
                              <div className="birr-security-ribbon"></div>

                              {/* Styled Visual Thumbnail Badge */}
                              <div
                                className={`relative h-24 bg-gradient-to-br ${grad} flex items-center justify-center border-b border-birr-gold/25`}
                              >
                                <span className="text-4xl group-hover:scale-110 transition-transform duration-200 drop-shadow-2xs">
                                  {item.emoji}
                                </span>

                                {/* Top-right Category Tag */}
                                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-white/85 backdrop-blur-xs text-birr-ink border border-white">
                                  {item.category}
                                </span>

                                {/* Top-left Verified Check Badge */}
                                <span
                                  title="በኤጀንት የተረጋገጠ"
                                  className="absolute top-2 left-2 w-5 h-5 rounded-full bg-birr-forest text-white flex items-center justify-center text-[9px] shadow-2xs"
                                >
                                  <i className="fa-solid fa-check"></i>
                                </span>
                              </div>

                              {/* Essential Scannable Card Body */}
                              <div className="p-2.5">
                                <h3 className="text-[13px] font-extrabold text-birr-ink leading-snug line-clamp-1">
                                  {item.title}
                                </h3>
                                <p className="text-[14px] font-extrabold text-birr-forest mt-1 tracking-tight">
                                  {formatBirr(item.price)}
                                </p>
                              </div>
                            </div>

                            {/* Compact Neighborhood Footer */}
                            <div className="px-2.5 pb-2.5 pt-1.5 border-t border-birr-ink/8 flex items-center justify-between gap-1 text-[10px]">
                              <span className="inline-flex items-center gap-1 font-bold text-birr-ink/80 truncate">
                                <i className="fa-solid fa-location-dot text-birr-forest text-[9px]"></i>
                                <span className="truncate">{item.location}</span>
                              </span>
                              <span className="text-birr-forest font-extrabold shrink-0 flex items-center gap-0.5">
                                <span>ዝርዝር</span>
                                <i className="fa-solid fa-chevron-left text-[8px]"></i>
                              </span>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>

                  {/* Subtle, Non-Cluttering Footer Banner for Buyer Wishlist ("ፍላጎት ማስቀመጫ") */}
                  {filteredListings.length > 0 && (
                    <div
                      id="wishlist-footer-banner"
                      className="mt-5 glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 border-birr-gold/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-birr-gold/20 border border-birr-gold/45 text-birr-ink flex items-center justify-center shrink-0">
                          <i className="fa-solid fa-wand-magic-sparkles text-sm text-birr-forest"></i>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-birr-ink">የሚፈልጉትን ዕቃ አጡ?</p>
                          <p className="text-[11px] text-birr-ink/75 font-medium">
                            ፍላጎትዎን ያስቀምጡ — ኤጀንቶች አፈላልገው ያገናኙዎታል
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openWishlistModal('')}
                        className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-birr-ink text-birr-goldBright hover:bg-birr-forest hover:text-white transition-all shadow-xs cursor-pointer"
                      >
                        + ፍላጎት አስቀምጥ
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-view B: My Orders & Saved Wishes (ትዕዛዞቼ) */}
              {currentBottomTab === 'orders' && (
                <div id="buyer-tab-orders" className="fade-in space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-extrabold text-birr-ink">ትዕዛዞቼ እና ፍላጎቶቼ</h2>
                      <p className="text-xs text-birr-ink/75 font-medium">
                        የግዢ ጥያቄዎችዎ እና ለኤጀንት የተላኩ ፍላጎቶች
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openWishlistModal('')}
                      className="px-3 py-1.5 rounded-xl bg-birr-forest text-white text-xs font-extrabold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <i className="fa-solid fa-plus text-[10px]"></i>
                      <span>አዲስ ፍላጎት</span>
                    </button>
                  </div>

                  {/* Saved Buyer Wishes Section */}
                  <div id="buyer-wishes-section">
                    <h3 className="text-xs font-extrabold text-birr-ink/80 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <i className="fa-solid fa-bookmark text-birr-gold"></i>
                      <span>የተቀመጡ የገዢ ፍላጎቶች (ፍላጎት ማስቀመጫ)</span>
                    </h3>
                    <div id="wishes-list" className="space-y-2.5">
                      {buyerWishes.length === 0 ? (
                        <div className="glass-card rounded-2xl p-4 text-center text-xs text-birr-ink/70">
                          እስካሁን ያስቀመጡት የፍላጎት ጥያቄ የለም።
                        </div>
                      ) : (
                        buyerWishes.map((w) => {
                          const isMatched = w.status === 'matched';
                          return (
                            <div key={w.wishId} className="glass-card rounded-3xl p-4 border-birr-gold/55">
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-[11px] font-bold text-birr-ink/60">
                                  #{w.wishId} • {w.category} • {w.timestamp}
                                </span>
                                {isMatched ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-birr-forest/15 text-birr-forest border border-birr-forest/25">
                                    <i className="fa-solid fa-circle-check"></i> ኤጀንት ተመድቧል
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-birr-gold/25 text-birr-ink border border-birr-gold/45">
                                    <i className="fa-solid fa-hourglass-half text-amber-800"></i> በመጠባበቅ ላይ
                                  </span>
                                )}
                              </div>

                              <h4 className="text-base font-extrabold text-birr-ink">
                                {w.description}
                              </h4>
                              <p className="text-xs font-extrabold text-birr-forest mt-0.5">
                                የበጀት ግምት፦ {formatBirr(w.budget)}
                              </p>
                              {w.note && <p className="text-xs text-birr-ink/75 mt-1">{w.note}</p>}

                              <div className="mt-2.5 bg-white/65 rounded-2xl p-2.5 border border-white/80 text-[11px]">
                                {isMatched ? (
                                  <p className="text-birr-forest font-extrabold">
                                    ✓{' '}
                                    {w.agentReply ||
                                      'ኤጀንቱ ተመሳሳይ አቅራቢ አግኝቷል! በስልክ ቁጥር 0911-22-3344 ይገናኙ።'}
                                  </p>
                                ) : (
                                  <p className="text-amber-900 font-semibold">
                                    ⏳ ፍላጎትዎ ለተረጋገጡ የአለታ ወንዶ ኤጀንቶች ተላልፏል።
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Direct Item Purchase Requests Section */}
                  <div className="pt-1">
                    <h3 className="text-xs font-extrabold text-birr-ink/80 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <i className="fa-solid fa-handshake text-birr-forest"></i>
                      <span>የቀጥታ ግዢ ጥያቄዎች</span>
                    </h3>
                    <div id="orders-list" className="space-y-3">
                      {orders.length === 0 ? (
                        <div className="glass-card rounded-2xl p-4 text-center text-xs text-birr-ink/70">
                          እስካሁን ምንም ቀጥታ የግዢ ጥያቄ አላስገቡም።
                        </div>
                      ) : (
                        orders.map((ord) => {
                          const isVerified = ord.status === 'verified';
                          return (
                            <div key={ord.orderId} className="glass-card rounded-3xl p-4">
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-[11px] font-bold text-birr-ink/60">
                                  #{ord.orderId} • {ord.timestamp}
                                </span>
                                {isVerified ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-birr-forest/15 text-birr-forest border border-birr-forest/25">
                                    <i className="fa-solid fa-circle-check"></i> ኤጀንት ተመድቧል
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-birr-gold/25 text-birr-ink border border-birr-gold/45">
                                    <i className="fa-solid fa-clock text-amber-800"></i> በመጠባበቅ ላይ
                                  </span>
                                )}
                              </div>

                              <h4 className="text-base font-extrabold text-birr-ink">
                                {ord.itemTitle}
                              </h4>
                              <p className="text-sm font-extrabold text-birr-forest mt-0.5">
                                {formatBirr(ord.price)}
                              </p>

                              <div className="mt-2.5 bg-white/65 rounded-2xl p-3 border border-white/80 text-xs text-birr-ink/80 space-y-1">
                                <p>
                                  <span className="font-extrabold text-birr-ink">ቦታ፦</span>{' '}
                                  {ord.location}
                                </p>
                                <p>
                                  <span className="font-extrabold text-birr-ink">መልዕክት፦</span>{' '}
                                  {ord.note}
                                </p>
                                <p
                                  className={`pt-1 text-[11px] ${
                                    isVerified
                                      ? 'text-birr-forest font-extrabold'
                                      : 'text-amber-900 font-semibold'
                                  }`}
                                >
                                  {isVerified
                                    ? '✓ ኤጀንቱ ከሻጩ ጋር ተነጋግሯል፤ የመገናኛ ቀጠሮ ተይዟል (ስልክ፡ 0911-22-3344)።'
                                    : '⏳ ኤጀንቱ የንብረቱን ትክክለኛነት እያረጋገጠ ነው። ማንነትዎ ስውር ነው።'}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* VIEW 2: SELLER WORKSPACE (ሻጭ) */}
          {currentRole === 'seller' && (
            <section id="view-seller" className="fade-in space-y-5">
              <div className="glass-card rounded-3xl overflow-hidden">
                <div className="birr-security-ribbon"></div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-base font-extrabold text-birr-ink">አዲስ ዕቃ / ንብረት ይለጥፉ</h2>
                      <p className="text-xs text-birr-ink/75">
                        ስልክ ቁጥርዎ ከህዝብ ስውር ነው፤ ኤጀንቱ ብቻ ያገናኝዎታል
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-2xl bg-birr-forest/15 border border-birr-forest/25 text-birr-forest flex items-center justify-center shrink-0">
                      <i className="fa-solid fa-plus text-sm"></i>
                    </span>
                  </div>

                  <form id="seller-form" onSubmit={handlePostItem} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="item-category"
                          className="block text-xs font-bold text-birr-ink mb-1"
                        >
                          ምድብ *
                        </label>
                        <select
                          id="item-category"
                          value={itemCategory}
                          onChange={(e) => setItemCategory(e.target.value as ItemCategory)}
                          className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                        >
                          {ITEM_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="item-price"
                          className="block text-xs font-bold text-birr-ink mb-1"
                        >
                          ዋጋ (በብር) *
                        </label>
                        <input
                          type="number"
                          id="item-price"
                          required
                          min={1}
                          value={itemPrice}
                          onChange={(e) => setItemPrice(e.target.value)}
                          placeholder="ለምሳሌ፡ 150000"
                          className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="item-title"
                        className="block text-xs font-bold text-birr-ink mb-1"
                      >
                        የዕቃው / ንብረቱ ስም *
                      </label>
                      <input
                        type="text"
                        id="item-title"
                        required
                        value={itemTitle}
                        onChange={(e) => setItemTitle(e.target.value)}
                        placeholder="ለምሳሌ፡ ባለ 2 ክፍል ዘመናዊ ቤት"
                        className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="item-location"
                          className="block text-xs font-bold text-birr-ink mb-1"
                        >
                          ሰፈር / አካባቢ *
                        </label>
                        <select
                          id="item-location"
                          value={itemLocation}
                          onChange={(e) => setItemLocation(e.target.value)}
                          className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                        >
                          {LOCATIONS.map((loc) => (
                            <option key={loc} value={loc}>
                              {loc}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="seller-phone"
                          className="block text-xs font-bold text-birr-ink mb-1"
                        >
                          የሻጭ ስልክ (ስውር) *
                        </label>
                        <input
                          type="tel"
                          id="seller-phone"
                          required
                          value={sellerPhone}
                          onChange={(e) => setSellerPhone(e.target.value)}
                          className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="item-desc"
                        className="block text-xs font-bold text-birr-ink mb-1"
                      >
                        አጭር መግለጫ
                      </label>
                      <textarea
                        id="item-desc"
                        rows={2}
                        value={itemDesc}
                        onChange={(e) => setItemDesc(e.target.value)}
                        placeholder="የዕቃውን ሁኔታ፣ ስፋት ወይም ተጨማሪ መረጃ እዚህ ይጻፉ..."
                        className="w-full glass-input rounded-xl px-3.5 py-2 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-birr-forest to-birr-sage hover:from-birr-ink hover:to-birr-forest active:scale-[0.99] text-white font-extrabold py-3.5 px-4 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <i className="fa-solid fa-paper-plane text-birr-goldBright"></i>
                      <span>በኤጀንት ማረጋገጫ ገበያ ላይ ይልቀቁ</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Seller's Active Listings */}
              <div>
                <h3 className="text-sm font-extrabold text-birr-ink mb-2.5 flex items-center justify-between">
                  <span>እርስዎ የለጠፏቸው ዕቃዎች</span>
                  <span
                    id="seller-count"
                    className="text-xs font-extrabold text-birr-forest bg-white/75 border border-birr-forest/25 px-2.5 py-0.5 rounded-full"
                  >
                    {userListings.length}
                  </span>
                </h3>
                <div id="seller-listings-container" className="space-y-2.5">
                  {userListings.length === 0 ? (
                    <div className="glass-card rounded-2xl border-dashed p-5 text-center text-xs font-medium text-birr-ink/70">
                      እስካሁን አዲስ ዕቃ አልለጠፉም። ከላይ ያለውን ቅጽ በመሙላት ይሞክሩ።
                    </div>
                  ) : (
                    userListings.map((item) => (
                      <div
                        key={item.id}
                        className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{item.emoji}</span>
                            <h4 className="text-sm font-extrabold text-birr-ink">{item.title}</h4>
                          </div>
                          <p className="text-xs font-extrabold text-birr-forest mt-0.5">
                            {formatBirr(item.price)} • {item.location}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-birr-forest/15 text-birr-forest border border-birr-forest/25 shrink-0">
                          በገበያ ላይ
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {/* VIEW 3: AGENT WORKSPACE (ኤጀንት — visible ONLY when unlocked) */}
          {currentRole === 'agent' && isAgentUnlocked && (
            <section id="view-agent" className="fade-in space-y-4">
              {/* Verified Agent & 2% Commission Tracker Card */}
              <div className="glass-dark-ink text-white rounded-3xl p-4 relative overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-birr-gold to-birr-goldBright text-birr-ink mb-2">
                      <i className="fa-solid fa-certificate"></i> የተረጋገጠ ኤጀንት #
                      {agentAuth?.label || 'AW-04'}
                    </span>
                    <h2 className="text-base font-extrabold">የኤጀንት ማጣሪያ እና ኮሚሽን ቋት</h2>
                    <p className="text-xs text-white/80 mt-0.5">
                      የገዢ ጥያቄዎችን እና ያልተገኙ ዕቃዎች ፍላጎትን ያገናኙ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={lockAgentPortal}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-white/12 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer"
                  >
                    <i className="fa-solid fa-right-from-bracket text-birr-goldBright"></i>
                    <span>ውጣ</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/15">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2.5 border border-white/15">
                    <p className="text-[11px] text-white/75">ጠቅላላ የተገኘ ኮሚሽን (2%)</p>
                    <p
                      id="agent-total-commission"
                      className="text-base font-extrabold text-birr-goldBright mt-0.5"
                    >
                      {formatBirr(totalCommission)}
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2.5 border border-white/15">
                    <p className="text-[11px] text-white/75">ክትትል የሚፈልጉ</p>
                    <p id="agent-pending-count" className="text-base font-extrabold text-white mt-0.5">
                      {pendingTotal} ጉዳዮች
                    </p>
                  </div>
                </div>
              </div>

              {/* Two Clean Sub-Tabs inside Agent View */}
              <div className="grid grid-cols-2 gap-2 bg-white/55 backdrop-blur-md p-1 rounded-2xl border border-birr-gold/35">
                <button
                  type="button"
                  onClick={() => setCurrentAgentSubTab('deals')}
                  id="agent-subtab-deals"
                  className={`py-2.5 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    currentAgentSubTab === 'deals'
                      ? 'font-extrabold bg-birr-ink text-white shadow-xs'
                      : 'font-bold text-birr-ink hover:bg-white/60'
                  }`}
                >
                  <span>የግዢ ጥያቄዎች</span>
                  <span
                    id="agent-deals-badge"
                    className="px-1.5 py-0.5 rounded-full text-[10px] bg-birr-gold text-birr-ink"
                  >
                    {orders.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentAgentSubTab('wishes')}
                  id="agent-subtab-wishes"
                  className={`py-2.5 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    currentAgentSubTab === 'wishes'
                      ? 'font-extrabold bg-birr-ink text-white shadow-xs'
                      : 'font-bold text-birr-ink hover:bg-white/60'
                  }`}
                >
                  <span>የገዢዎች ፍላጎት</span>
                  <span
                    id="agent-wishes-badge"
                    className="px-1.5 py-0.5 rounded-full text-[10px] bg-birr-forest text-white"
                  >
                    {buyerWishes.length}
                  </span>
                </button>
              </div>

              {/* Agent Sub-tab 1: Direct Buy Requests ("የግዢ ጥያቄዎች") */}
              {currentAgentSubTab === 'deals' && (
                <div id="agent-panel-deals" className="space-y-3">
                  <div id="agent-deals-list" className="space-y-3">
                    {orders.map((ord) => {
                      const isVerified = ord.status === 'verified';
                      return (
                        <div key={ord.orderId} className="glass-card rounded-3xl p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-bold text-birr-ink/60">
                                ትዕዛዝ #{ord.orderId}
                              </span>
                              <h4 className="text-base font-extrabold text-birr-ink">
                                {ord.itemTitle}
                              </h4>
                              <p className="text-xs font-extrabold text-birr-forest">
                                {formatBirr(ord.price)}
                              </p>
                            </div>
                            <div className="text-left bg-birr-gold/20 border border-birr-gold/45 px-2.5 py-1.5 rounded-2xl">
                              <p className="text-[10px] font-bold text-birr-ink/80">ኮሚሽን (2%)</p>
                              <p className="text-xs font-extrabold text-birr-ink">
                                {formatBirr(ord.commission)}
                              </p>
                            </div>
                          </div>

                          <div className="bg-white/70 rounded-2xl p-3 border border-white/80 text-xs space-y-1">
                            <p className="text-[11px] font-extrabold text-birr-ink flex items-center gap-1.5">
                              <i className="fa-solid fa-eye-slash text-birr-gold"></i>
                              <span>ሚስጥራዊ የገዢ መረጃ፦</span>
                            </p>
                            <p className="text-birr-ink/85">
                              <span className="font-bold">ገዢ፦</span> {ord.buyerName} (
                              {ord.buyerPhone})
                            </p>
                            <p className="text-birr-ink/75">
                              <span className="font-bold">ፍላጎት፦</span> {ord.note}
                            </p>
                          </div>

                          {isVerified ? (
                            <div className="w-full py-2.5 px-3 rounded-xl bg-birr-forest/15 border border-birr-forest/25 text-birr-forest text-xs font-extrabold text-center flex items-center justify-center gap-1.5">
                              <i className="fa-solid fa-circle-check"></i>
                              <span>ተረጋግጧል • ኮሚሽን ተመዝግቧል</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => approveDealByAgent(ord.orderId)}
                              className="w-full bg-gradient-to-r from-birr-gold to-birr-goldBright hover:brightness-105 active:scale-[0.99] text-birr-ink font-extrabold py-3 px-4 rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <i className="fa-solid fa-shield-check"></i>
                              <span>አረጋግጥና አገናኝ</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Agent Sub-tab 2: Buyer Wishlist Requests ("የገዢዎች ፍላጎት") */}
              {currentAgentSubTab === 'wishes' && (
                <div id="agent-panel-wishes" className="space-y-3">
                  <div id="agent-wishes-list" className="space-y-3">
                    {buyerWishes.map((w) => {
                      const isMatched = w.status === 'matched';
                      const estCommission = Math.round(w.budget * 0.02);
                      return (
                        <div
                          key={w.wishId}
                          className="glass-card rounded-3xl p-4 space-y-3 border-birr-gold/55"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-birr-forest">
                                <i className="fa-solid fa-wand-magic-sparkles"></i> ፍላጎት #{w.wishId}{' '}
                                • {w.category}
                              </span>
                              <h4 className="text-base font-extrabold text-birr-ink mt-0.5">
                                {w.description}
                              </h4>
                              <p className="text-xs font-extrabold text-birr-forest">
                                የበጀት ግምት፦ {formatBirr(w.budget)}
                              </p>
                            </div>
                            <div className="text-left bg-birr-gold/20 border border-birr-gold/45 px-2.5 py-1.5 rounded-2xl">
                              <p className="text-[10px] font-bold text-birr-ink/80">ግምት ኮሚሽን</p>
                              <p className="text-xs font-extrabold text-birr-ink">
                                {formatBirr(estCommission)}
                              </p>
                            </div>
                          </div>

                          <div className="bg-white/70 rounded-2xl p-3 border border-white/80 text-xs space-y-1">
                            <p className="text-birr-ink/85">
                              <span className="font-bold">ፈላጊ ገዢ፦</span> {w.buyerName} (
                              {w.buyerPhone})
                            </p>
                            {w.note && (
                              <p className="text-birr-ink/75">
                                <span className="font-bold">ማስታወሻ፦</span> {w.note}
                              </p>
                            )}
                          </div>

                          {isMatched ? (
                            <div className="w-full py-2.5 px-3 rounded-xl bg-birr-forest/15 border border-birr-forest/25 text-birr-forest text-xs font-extrabold text-center flex items-center justify-center gap-1.5">
                              <i className="fa-solid fa-circle-check"></i>
                              <span>ለገዢው ምላሽ ተልኳል • ኮሚሽን ተመዝግቧል</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => matchWishByAgent(w.wishId)}
                              className="w-full bg-gradient-to-r from-birr-forest to-birr-sage hover:from-birr-ink hover:to-birr-forest active:scale-[0.99] text-white font-extrabold py-3 px-4 rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <i className="fa-solid fa-magnifying-glass-plus text-birr-goldBright"></i>
                              <span>ዕቃውን አግኝቻለሁ / ምላሽ ስጥ</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>

        {/* BOTTOM NAVIGATION BAR (Buyer Mode Only: ገበያ / ትዕዛዞቼ) */}
        {currentRole === 'buyer' && (
          <nav
            id="buyer-bottom-nav"
            className="fixed bottom-0 left-0 right-0 z-30 px-3 pb-3 pt-1 pointer-events-none"
          >
            <div className="max-w-md mx-auto glass-panel rounded-2xl p-1.5 grid grid-cols-2 gap-2 pointer-events-auto shadow-lg">
              <button
                type="button"
                onClick={() => setCurrentBottomTab('market')}
                id="nav-btn-market"
                className={`py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  currentBottomTab === 'market'
                    ? 'font-extrabold bg-birr-ink text-white shadow-xs'
                    : 'font-bold text-birr-ink hover:bg-white/60'
                }`}
              >
                <i className="fa-solid fa-shop text-birr-goldBright"></i>
                <span>ገበያ</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentBottomTab('orders')}
                id="nav-btn-orders"
                className={`py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 relative cursor-pointer ${
                  currentBottomTab === 'orders'
                    ? 'font-extrabold bg-birr-ink text-white shadow-xs'
                    : 'font-bold text-birr-ink hover:bg-white/60'
                }`}
              >
                <i className="fa-solid fa-receipt text-birr-forest"></i>
                <span>ትዕዛዞቼ</span>
                <span
                  id="orders-badge"
                  className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-birr-gold text-birr-ink"
                >
                  {totalBadgeCount}
                </span>
              </button>
            </div>
          </nav>
        )}
      </div>

      {/* MODAL 0: INTERACTIVE ITEM DETAIL DRAWER / MODAL */}
      {activeDetailItem && (
        <div
          id="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDetailModal();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-birr-ink/55 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="bg-[#F8F5EA]/95 backdrop-blur-xl w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-birr-gold/50 fade-in max-h-[90vh] flex flex-col">
            <div className="birr-security-ribbon shrink-0"></div>

            {/* Modal Top Header */}
            <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span
                  id="detail-category-badge"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold bg-white/85 border border-birr-gold/35 text-birr-ink"
                >
                  {activeDetailItem.emoji} {activeDetailItem.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-birr-forest/15 text-birr-forest border border-birr-forest/25">
                  <i className="fa-solid fa-circle-check text-[10px]"></i> የተረጋገጠ
                </span>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                aria-label="ዝጋ"
                className="w-8 h-8 rounded-full bg-white/85 border border-gray-200 text-birr-ink hover:bg-white flex items-center justify-center shrink-0 shadow-2xs cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Scrollable Detail Content */}
            <div className="px-5 pb-5 overflow-y-auto space-y-3.5">
              {/* Styled Visual Banner */}
              <div
                id="detail-visual-box"
                className="w-full h-32 rounded-2xl bg-gradient-to-br from-birr-forest/15 via-birr-gold/15 to-birr-sage/20 border border-birr-gold/40 flex flex-col items-center justify-center relative overflow-hidden"
              >
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_#2D5A3C_1px,_transparent_1px)] [background-size:12px_12px]"></div>
                <span id="detail-emoji" className="text-5xl drop-shadow-xs z-10">
                  {activeDetailItem.emoji}
                </span>
                <span
                  id="detail-condition-pill"
                  className="mt-2 z-10 px-3 py-0.5 rounded-full text-[11px] font-extrabold bg-white/85 text-birr-ink border border-birr-gold/35"
                >
                  ሁኔታ፦ {activeDetailItem.condition || 'ንጹህ / ዝግጁ'}
                </span>
              </div>

              {/* Title & Price */}
              <div>
                <h3
                  id="detail-title"
                  className="text-lg font-extrabold text-birr-ink leading-snug"
                >
                  {activeDetailItem.title}
                </h3>
                <div className="mt-1.5 inline-flex items-baseline gap-2 px-3.5 py-1.5 rounded-2xl bg-birr-forest/12 border border-birr-forest/25">
                  <span
                    id="detail-price"
                    className="text-xl font-extrabold text-birr-forest tracking-tight"
                  >
                    {formatBirr(activeDetailItem.price)}
                  </span>
                  <span className="text-[11px] font-bold text-birr-ink/65">(ድርድር አለው)</span>
                </div>
              </div>

              {/* Structured Specs Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white/75 backdrop-blur-md rounded-2xl p-3 border border-white/90">
                  <p className="text-[10px] font-bold text-birr-ink/60">አካባቢ / ሰፈር</p>
                  <p
                    id="detail-location"
                    className="text-xs font-extrabold text-birr-ink mt-0.5 flex items-center gap-1"
                  >
                    <i className="fa-solid fa-location-dot text-birr-forest"></i>{' '}
                    {activeDetailItem.location}
                  </p>
                </div>
                <div className="bg-white/75 backdrop-blur-md rounded-2xl p-3 border border-white/90">
                  <p className="text-[10px] font-bold text-birr-ink/60">የሻጭ ሁኔታ</p>
                  <p
                    id="detail-seller"
                    className="text-xs font-extrabold text-birr-ink mt-0.5 flex items-center gap-1"
                  >
                    <i className="fa-solid fa-user-shield text-birr-gold"></i>{' '}
                    {activeDetailItem.sellerCode}
                  </p>
                </div>
              </div>

              {/* Key Highlights / Specifications */}
              <div className="bg-white/75 backdrop-blur-md rounded-2xl p-3.5 border border-birr-gold/30 space-y-1.5">
                <p className="text-xs font-extrabold text-birr-ink flex items-center gap-1.5">
                  <i className="fa-solid fa-list-check text-birr-forest"></i>
                  <span>ዝርዝር መረጃ እና መግለጫ</span>
                </p>
                <p
                  id="detail-specs"
                  className="text-[11px] font-bold text-birr-forest bg-birr-forest/8 px-2.5 py-1.5 rounded-xl"
                >
                  {activeDetailItem.specs ||
                    `${activeDetailItem.category} • በአለታ ወንዶ ${activeDetailItem.location}`}
                </p>
                <p id="detail-desc" className="text-xs text-birr-ink/85 leading-relaxed pt-0.5">
                  {activeDetailItem.description}
                </p>
              </div>

              {/* Optional Inline Quick Question Box for Agent */}
              {askAgentOpen && (
                <div
                  id="ask-agent-box"
                  className="bg-white/85 rounded-2xl p-3 border border-birr-forest/35 space-y-2 fade-in"
                >
                  <label
                    htmlFor="agent-quick-question"
                    className="block text-xs font-extrabold text-birr-ink"
                  >
                    ለኤጀንቱ ጥያቄዎን ይጻፉ፦
                  </label>
                  <div className="flex gap-2">
                    <input
                      ref={quickQuestionInputRef}
                      type="text"
                      id="agent-quick-question"
                      value={agentQuickQuestion}
                      onChange={(e) => setAgentQuickQuestion(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          submitQuickAgentQuestion();
                        }
                      }}
                      placeholder="ለምሳሌ፡ ዋጋው ምን ያህል ይቀንሳል? ካርታ አለው?"
                      className="flex-1 glass-input rounded-xl px-3 py-2 text-xs text-birr-ink focus:outline-none focus:border-birr-forest"
                    />
                    <button
                      type="button"
                      onClick={submitQuickAgentQuestion}
                      className="px-3.5 py-2 rounded-xl bg-birr-ink text-birr-goldBright text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      ላክ
                    </button>
                  </div>
                </div>
              )}

              {/* Prominent Action Buttons */}
              <div className="pt-1 grid grid-cols-5 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAskAgentOpen((prev) => !prev)}
                  className="col-span-2 py-3.5 px-3 rounded-2xl text-xs font-extrabold bg-white/85 hover:bg-white text-birr-ink border border-birr-gold/50 shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <i className="fa-solid fa-comment-dots text-birr-forest"></i>
                  <span>ለኤጀንት ጥያቄ ጠይቅ</span>
                </button>
                <button
                  type="button"
                  id="detail-buy-btn"
                  onClick={() => {
                    const target = activeDetailItem;
                    closeDetailModal();
                    openOrderModal(target);
                  }}
                  className="col-span-3 py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-birr-forest to-birr-sage hover:from-birr-ink hover:to-birr-forest text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <i className="fa-solid fa-handshake text-birr-goldBright"></i>
                  <span>ለመግዛት ጥያቄ ላክ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: DIRECT BUY REQUEST MODAL (ለመግዛት ጠይቅ) */}
      {selectedItemForOrder && (
        <div
          id="order-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-item-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeOrderModal();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-birr-ink/50 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="bg-[#F8F5EA]/95 backdrop-blur-xl w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-birr-gold/45 fade-in">
            <div className="birr-security-ribbon"></div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-birr-forest/15 text-birr-forest border border-birr-forest/20 mb-1">
                    <i className="fa-solid fa-shield-check"></i> በኤጀንት የተጠበቀ ግብይት
                  </span>
                  <h3
                    id="modal-item-title"
                    className="text-lg font-extrabold text-birr-ink leading-snug"
                  >
                    {selectedItemForOrder.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeOrderModal}
                  aria-label="ዝጋ"
                  className="w-8 h-8 rounded-full bg-white/80 border border-gray-200 text-birr-ink hover:bg-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div className="bg-white/75 backdrop-blur-md border border-birr-gold/35 rounded-2xl p-3.5 mb-4 space-y-2">
                <div className="flex justify-between text-xs text-birr-ink/80">
                  <span>የተጠየቀ ዋጋ፦</span>
                  <span id="modal-item-price" className="font-extrabold text-birr-forest text-sm">
                    {formatBirr(selectedItemForOrder.price)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-birr-ink/80">
                  <span>የኤጀንት አገልግሎት ክፍያ (2%)፦</span>
                  <span id="modal-agent-fee" className="font-extrabold text-amber-800">
                    {formatBirr(Math.round(selectedItemForOrder.price * 0.02))}
                  </span>
                </div>
                <div className="border-t border-birr-ink/10 pt-2 flex items-start gap-2 text-[11px] text-birr-ink/75">
                  <i className="fa-solid fa-lock text-birr-forest mt-0.5"></i>
                  <span>
                    ስልክ ቁጥርዎ ለሻጩ በቀጥታ አይሰጥም። ኤጀንቱ ዕቃውን ካረጋገጠ በኋላ በአካል እንዲገናኙ ያደርጋል።
                  </span>
                </div>
              </div>

              <form onSubmit={submitBuyerOrder} className="space-y-3">
                <div>
                  <label htmlFor="buyer-name" className="block text-xs font-bold text-birr-ink mb-1">
                    የእርስዎ ስም (ለኤጀንቱ ብቻ የሚታይ) *
                  </label>
                  <input
                    type="text"
                    id="buyer-name"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="buyer-phone"
                    className="block text-xs font-bold text-birr-ink mb-1"
                  >
                    ስልክ ቁጥር (ሚስጥራዊነቱ የተጠበቀ) *
                  </label>
                  <input
                    type="tel"
                    id="buyer-phone"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div>
                  <label htmlFor="buyer-note" className="block text-xs font-bold text-birr-ink mb-1">
                    ለኤጀንቱ የሚላክ መልዕክት / የመጎብኛ ቀን
                  </label>
                  <input
                    type="text"
                    id="buyer-note"
                    value={buyerNote}
                    onChange={(e) => setBuyerNote(e.target.value)}
                    placeholder="ለምሳሌ፡ ነገ ጠዋት በአካል ማየት እፈልጋለሁ"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div className="pt-1 flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeOrderModal}
                    className="w-1/3 py-3 rounded-xl text-sm font-bold bg-white/80 border border-gray-200 text-birr-ink hover:bg-white transition-all cursor-pointer"
                  >
                    ይቅር
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-birr-forest to-birr-sage hover:from-birr-ink hover:to-birr-forest text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="fa-solid fa-check-circle text-birr-goldBright"></i>
                    <span>ጥያቄውን ለኤጀንት ላክ</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CLEAN BUYER WISHLIST MODAL ("ፍላጎት ማስቀመጫ") */}
      {wishlistModalOpen && (
        <div
          id="wishlist-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishlist-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeWishlistModal();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-birr-ink/50 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="bg-[#F8F5EA]/95 backdrop-blur-xl w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-birr-gold/50 fade-in">
            <div className="birr-security-ribbon"></div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-birr-gold/25 text-birr-ink border border-birr-gold/45 mb-1">
                    <i className="fa-solid fa-wand-magic-sparkles text-birr-forest"></i> ፍላጎት ማስቀመጫ
                  </span>
                  <h3
                    id="wishlist-modal-title"
                    className="text-lg font-extrabold text-birr-ink leading-snug"
                  >
                    የሚፈልጉትን ዕቃ ለኤጀንቶች ይንገሩ
                  </h3>
                  <p className="text-xs text-birr-ink/75 mt-0.5">
                    ገበያ ውስጥ ያጡትን ዕቃ እዚህ ያስቀምጡ፤ ኤጀንቶች ሲያገኙ ያሳውቁዎታል።
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeWishlistModal}
                  aria-label="ዝጋ"
                  className="w-8 h-8 rounded-full bg-white/80 border border-gray-200 text-birr-ink hover:bg-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <form onSubmit={submitBuyerWish} className="space-y-3">
                <div>
                  <label
                    htmlFor="wish-category"
                    className="block text-xs font-bold text-birr-ink mb-1"
                  >
                    ምድብ *
                  </label>
                  <select
                    id="wish-category"
                    value={wishCategory}
                    onChange={(e) => setWishCategory(e.target.value as ItemCategory)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  >
                    {ITEM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="wish-description"
                    className="block text-xs font-bold text-birr-ink mb-1"
                  >
                    ምን ይፈልጋሉ? *
                  </label>
                  <input
                    type="text"
                    id="wish-description"
                    required
                    value={wishDescription}
                    onChange={(e) => setWishDescription(e.target.value)}
                    placeholder="ለምሳሌ፦ ባለ 2 ክፍል ቤት ወይም ባጃጅ"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wish-budget"
                    className="block text-xs font-bold text-birr-ink mb-1"
                  >
                    የበጀት ግምት (በብር) *
                  </label>
                  <input
                    type="number"
                    id="wish-budget"
                    required
                    min={1}
                    value={wishBudget}
                    onChange={(e) => setWishBudget(e.target.value)}
                    placeholder="ለምሳሌ፡ 450000"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div>
                  <label htmlFor="wish-note" className="block text-xs font-bold text-birr-ink mb-1">
                    ተጨማሪ ማስታወሻ (አማራጭ)
                  </label>
                  <input
                    type="text"
                    id="wish-note"
                    value={wishNote}
                    onChange={(e) => setWishNote(e.target.value)}
                    placeholder="ለምሳሌ፡ አለታ ወንዶ መሀል ከተማ አካባቢ ቢሆን ይመረጣል"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                <div className="pt-1 flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeWishlistModal}
                    className="w-1/3 py-3 rounded-xl text-sm font-bold bg-white/80 border border-gray-200 text-birr-ink hover:bg-white transition-all cursor-pointer"
                  >
                    ይቅር
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-birr-ink to-birr-forest text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="fa-solid fa-paper-plane text-birr-goldBright"></i>
                    <span>ፍላጎቴን አስቀምጥ</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: AGENT-ONLY ACCESS / LOGIN GATE */}
      {agentModalOpen && (
        <div
          id="agent-auth-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="agent-auth-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAgentAccessModal();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-birr-ink/55 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="bg-[#F8F5EA]/95 backdrop-blur-xl w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-birr-gold/50 fade-in">
            <div className="birr-security-ribbon"></div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-birr-forest/15 text-birr-forest border border-birr-forest/25 mb-1">
                    <i className="fa-solid fa-shield-halved"></i> ለኤጀንት ብቻ
                  </span>
                  <h3
                    id="agent-auth-title"
                    className="text-lg font-extrabold text-birr-ink leading-snug"
                  >
                    {agentAuth ? 'የኤጀንት መግቢያ' : 'የኤጀንት መለያ ይፍጠሩ'}
                  </h3>
                  <p className="text-xs text-birr-ink/75 mt-0.5">
                    {agentAuth
                      ? 'የኤጀንት ክፍሉን ለመክፈት የግል የሚስጥር ኮድዎን ያስገቡ።'
                      : 'ይህ ክፍል ለተረጋገጡ ኤጀንቶች ብቻ የተዘጋጀ ነው። ለመጀመር የግል ኮድዎን ያዘጋጁ።'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeAgentAccessModal}
                  aria-label="ዝጋ"
                  className="w-8 h-8 rounded-full bg-white/80 border border-gray-200 text-birr-ink hover:bg-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <form onSubmit={handleAgentAuthSubmit} className="space-y-3">
                {!agentAuth && (
                  <div>
                    <label
                      htmlFor="agent-label-input"
                      className="block text-xs font-bold text-birr-ink mb-1"
                    >
                      የኤጀንት መለያ ስም *
                    </label>
                    <input
                      type="text"
                      id="agent-label-input"
                      required
                      value={agentInputLabel}
                      onChange={(e) => setAgentInputLabel(e.target.value)}
                      placeholder="ለምሳሌ፡ AW-04"
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="agent-code-input"
                    className="block text-xs font-bold text-birr-ink mb-1"
                  >
                    የሚስጥር ኮድ {agentAuth ? '*' : '(ቢያንስ 4 ቁጥር/ፊደል) *'}
                  </label>
                  <input
                    type="password"
                    id="agent-code-input"
                    required
                    autoFocus
                    autoComplete={agentAuth ? 'current-password' : 'new-password'}
                    value={agentInputCode}
                    onChange={(e) => setAgentInputCode(e.target.value)}
                    placeholder="••••"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                  />
                </div>

                {!agentAuth && (
                  <div>
                    <label
                      htmlFor="agent-code-confirm"
                      className="block text-xs font-bold text-birr-ink mb-1"
                    >
                      የሚስጥር ኮዱን ያረጋግጡ *
                    </label>
                    <input
                      type="password"
                      id="agent-code-confirm"
                      required
                      autoComplete="new-password"
                      value={agentInputConfirmCode}
                      onChange={(e) => setAgentInputConfirmCode(e.target.value)}
                      placeholder="••••"
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-birr-ink focus:outline-none focus:border-birr-forest"
                    />
                  </div>
                )}

                {agentAuthError && (
                  <p className="text-xs font-bold text-birr-crimson bg-birr-crimson/10 border border-birr-crimson/25 rounded-xl px-3 py-2">
                    {agentAuthError}
                  </p>
                )}

                <div className="pt-1 flex gap-2.5">
                  <button
                    type="button"
                    onClick={closeAgentAccessModal}
                    className="w-1/3 py-3 rounded-xl text-sm font-bold bg-white/80 border border-gray-200 text-birr-ink hover:bg-white transition-all cursor-pointer"
                  >
                    ይቅር
                  </button>
                  <button
                    type="submit"
                    disabled={isAgentSubmitting}
                    className="w-2/3 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-birr-ink to-birr-forest text-white shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <i className="fa-solid fa-key text-birr-goldBright"></i>
                    <span>{agentAuth ? 'ግባ' : 'አስቀምጥና ግባ'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
