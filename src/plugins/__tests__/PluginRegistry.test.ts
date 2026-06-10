import { PluginRegistry } from '../PluginRegistry';
import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';

class MockPlugin extends PlatformPlugin {
  readonly platform: string;
  readonly displayName: string;
  private _configured: boolean;

  constructor(
    platform: string,
    displayName: string,
    configured: boolean
  ) {
    super();
    this.platform = platform;
    this.displayName = displayName;
    this._configured = configured;
  }

  isConfigured() { return this._configured; }
  async fetchProducts(): Promise<StandardProduct[]> { return []; }
  async fetchOrders(): Promise<StandardOrder[]> { return []; }
  async syncProduct(): Promise<StandardProduct> { throw new Error('nope'); }
}

test('register and get a plugin', () => {
  const r = new PluginRegistry();
  const p = new MockPlugin('taobao', '淘宝', false);
  r.register(p);
  expect(r.get('taobao')).toBe(p);
  expect(r.get('jd')).toBeUndefined();
});

test('list returns all registered plugins', () => {
  const r = new PluginRegistry();
  r.register(new MockPlugin('taobao', '淘宝', false));
  r.register(new MockPlugin('jd', '京东', true));
  expect(r.list()).toHaveLength(2);
});

test('listConfigured returns only configured plugins', () => {
  const r = new PluginRegistry();
  r.register(new MockPlugin('taobao', '淘宝', false));
  r.register(new MockPlugin('jd', '京东', true));
  const configured = r.listConfigured();
  expect(configured).toHaveLength(1);
  expect(configured[0].platform).toBe('jd');
});
