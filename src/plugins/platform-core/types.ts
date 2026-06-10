export type Platform = 'taobao' | 'jd' | 'pdd' | 'douyin' | 'kuaishou';
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'refunded';

export interface StandardProduct {
  platform: Platform;
  platformProductId: string;
  title: string;
  price: number;
  stock: number;
  sales: number;
  images: string[];
  category: string;
  shopName: string;
}

export interface OrderItem {
  platformProductId: string;
  title: string;
  quantity: number;
  price: number;
}

export interface StandardOrder {
  platform: Platform;
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  buyerNick: string;
  receiverInfo: Record<string, string>;
  items: OrderItem[];
  createdAt: number;
}
