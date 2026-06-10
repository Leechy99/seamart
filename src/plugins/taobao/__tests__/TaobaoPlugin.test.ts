import { TaobaoPlugin } from '../TaobaoPlugin';
import { runMigrations, closeDb } from '../../../db';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await runMigrations();
});

afterAll(async () => {
  await closeDb();
});

test('TaobaoPlugin has correct platform name', () => {
  const plugin = new TaobaoPlugin();
  expect(plugin.platform).toBe('taobao');
  expect(plugin.displayName).toBe('淘宝/天猫');
});

test('TaobaoPlugin.isConfigured returns false when not set up', () => {
  const plugin = new TaobaoPlugin();
  expect(plugin.isConfigured()).toBe(false);
});

test('fetchProducts returns mock data when not configured', async () => {
  const plugin = new TaobaoPlugin();
  const products = await plugin.fetchProducts();
  expect(products.length).toBeGreaterThan(0);
  expect(products[0].platform).toBe('taobao');
  expect(typeof products[0].price).toBe('number');
});

test('fetchOrders returns mock data when not configured', async () => {
  const plugin = new TaobaoPlugin();
  const orders = await plugin.fetchOrders();
  expect(orders.length).toBeGreaterThan(0);
  expect(orders[0].platform).toBe('taobao');
});

test('syncProduct returns a product structure', async () => {
  const plugin = new TaobaoPlugin();
  const result = await plugin.syncProduct('item999');
  expect(result.platform).toBe('taobao');
  expect(result.platformProductId).toBe('item999');
  expect(result.title).toBe('商品item999');
});
