import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';

class DummyPlugin extends PlatformPlugin {
  readonly platform = 'taobao';
  readonly displayName = '淘宝';

  isConfigured() { return false; }
  async fetchProducts(): Promise<StandardProduct[]> { return []; }
  async fetchOrders(): Promise<StandardOrder[]> { return []; }
  async syncProduct(): Promise<StandardProduct> { throw new Error('not implemented'); }
}

test('PlatformPlugin has correct platform name', () => {
  const plugin = new DummyPlugin();
  expect(plugin.platform).toBe('taobao');
  expect(plugin.displayName).toBe('淘宝');
  expect(plugin.isConfigured()).toBe(false);
});
