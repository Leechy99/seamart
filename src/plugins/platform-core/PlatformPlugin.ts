import { StandardProduct, StandardOrder } from './types';

export abstract class PlatformPlugin {
  abstract readonly platform: string;
  abstract readonly displayName: string;

  abstract fetchProducts(): Promise<StandardProduct[]>;
  abstract fetchOrders(status?: string): Promise<StandardOrder[]>;
  abstract syncProduct(productId: string): Promise<StandardProduct>;
  abstract isConfigured(): boolean;
}
