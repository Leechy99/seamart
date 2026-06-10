import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';

/**
 * TaobaoPlugin - Stub placeholder for Task 7.
 * This file will be expanded when the Taobao platform integration is implemented.
 */
export class TaobaoPlugin extends PlatformPlugin {
  readonly platform: string = 'taobao';
  readonly displayName: string = 'Taobao';

  async fetchProducts(): Promise<StandardProduct[]> {
    return [];
  }

  async fetchOrders(_status?: string): Promise<StandardOrder[]> {
    return [];
  }

  async syncProduct(_productId: string): Promise<StandardProduct> {
    throw new Error('TaobaoPlugin not fully implemented');
  }

  isConfigured(): boolean {
    return false;
  }
}
