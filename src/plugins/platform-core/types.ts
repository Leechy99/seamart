export type Platform = 'taobao' | 'jd' | 'pdd' | 'douyin' | 'kuaishou';
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'refunded';

const ORDER_STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'completed', 'refunded'];
export function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus);
}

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
