export type Role = 'buyer' | 'seller' | 'agent';

export type Category = 'ሁሉም' | 'ቤት' | 'ተሽከርካሪ' | 'ያገለገሉ ዕቃዎች' | 'ሌሎች';

export type ItemCategory = Exclude<Category, 'ሁሉም'>;

export type BottomTab = 'market' | 'orders';

export type AgentSubTab = 'deals' | 'wishes';

export type OrderStatus = 'pending' | 'verified';

export type WishStatus = 'pending' | 'matched';

export interface Listing {
  id: number;
  title: string;
  price: number;
  category: ItemCategory;
  location: string;
  emoji: string;
  condition: string;
  specs: string;
  description: string;
  sellerCode: string;
  isUserPosted: boolean;
}

export interface Order {
  orderId: string;
  itemId: number;
  itemTitle: string;
  price: number;
  commission: number;
  location: string;
  buyerName: string;
  buyerPhone: string;
  note: string;
  status: OrderStatus;
  timestamp: string;
}

export interface BuyerWish {
  wishId: string;
  category: ItemCategory;
  description: string;
  budget: number;
  note: string;
  buyerName: string;
  buyerPhone: string;
  status: WishStatus;
  agentReply: string;
  timestamp: string;
}

export interface ToastState {
  visible: boolean;
  message: string;
  isGold: boolean;
}
