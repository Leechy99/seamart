import { runMigrations, closeDb } from '../db';
import { productRepository } from '../ecommerce/ProductRepository';
import { orderRepository } from '../ecommerce/OrderRepository';
import { pluginRegistry } from '../plugins/PluginRegistry';
import { modelManager } from '../ai/ModelManager';
import { MiniMaxProvider } from '../ai/providers/MiniMaxProvider';
import { KimiProvider } from '../ai/providers/KimiProvider';
import { TaobaoPlugin } from '../plugins/taobao/TaobaoPlugin';
import { StandardProduct, StandardOrder } from '../plugins/platform-core/types';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await runMigrations();

  // Setup model manager
  modelManager.register('minimax', new MiniMaxProvider('test-key'));
  modelManager.register('kimi', new KimiProvider(''));

  // Register plugins
  pluginRegistry.register(new TaobaoPlugin());
});

afterAll(async () => {
  await closeDb();
});

test('plugin registry has taobao plugin', () => {
  const plugin = pluginRegistry.get('taobao');
  expect(plugin).toBeDefined();
  expect(plugin!.platform).toBe('taobao');
  expect(plugin!.displayName).toBe('淘宝/天猫');
});

test('modelManager routes to configured provider only', () => {
  const configured = modelManager.listConfigured();
  expect(configured).toContain('minimax');
  expect(configured).not.toContain('kimi');
});

test('product repository round-trip', async () => {
  const product: StandardProduct = {
    platform: 'taobao',
    platformProductId: 'smoke-test-001',
    title: '冒烟测试商品',
    price: 9.9,
    stock: 1,
    sales: 0,
    images: [],
    category: '测试',
    shopName: '测试店铺',
  };
  const id = await productRepository.upsert(product);
  expect(id).toBeGreaterThan(0);
  const found = await productRepository.findById(id);
  expect(found?.title).toBe('冒烟测试商品');
  expect(found?.price).toBe(9.9);
});

test('order repository round-trip', async () => {
  const order: StandardOrder = {
    platform: 'taobao',
    orderId: 'smoke-order-001',
    status: 'pending',
    totalAmount: 99.9,
    buyerNick: 'smoke_buyer',
    receiverInfo: {},
    items: [],
    createdAt: Math.floor(Date.now() / 1000),
  };
  const id = await orderRepository.upsert(order);
  expect(id).toBeGreaterThan(0);
  const all = await orderRepository.findAll();
  const found = all.find(o => o.orderId === 'smoke-order-001');
  expect(found).toBeDefined();
  expect(found!.status).toBe('pending');
});

test('TaobaoPlugin returns mock products', async () => {
  const plugin = pluginRegistry.get('taobao') as TaobaoPlugin;
  const products = await plugin.fetchProducts();
  expect(products.length).toBeGreaterThan(0);
  expect(products[0].platform).toBe('taobao');
  expect(products[0].platformProductId).toBeTruthy();
});

test('TaobaoPlugin returns mock orders', async () => {
  const plugin = pluginRegistry.get('taobao') as TaobaoPlugin;
  const orders = await plugin.fetchOrders();
  expect(orders.length).toBeGreaterThan(0);
  expect(orders[0].platform).toBe('taobao');
  expect(orders[0].orderId).toBeTruthy();
});

test('product repository findAll with platform filter', async () => {
  const products = await productRepository.findAll('taobao');
  expect(products.length).toBeGreaterThan(0);
  products.forEach(p => expect(p.platform).toBe('taobao'));
});

test('order repository findAll with status filter', async () => {
  const orders = await orderRepository.findAll(undefined, 'pending');
  const pending = orders.find(o => o.orderId === 'smoke-order-001');
  expect(pending).toBeDefined();
});
