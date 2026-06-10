import { ProductRepository } from '../ProductRepository';
import { StandardProduct } from '../../plugins/platform-core/types';
import { runMigrations, closeDb } from '../../db';

let repo: ProductRepository;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await runMigrations();
  repo = new ProductRepository();
});

afterAll(async () => {
  await closeDb();
});

const sampleProduct: StandardProduct = {
  platform: 'taobao',
  platformProductId: 'item789',
  title: '测试商品',
  price: 199.9,
  stock: 50,
  sales: 1234,
  images: ['http://img.com/1.jpg'],
  category: '服装',
  shopName: '测试店铺',
};

test('upsert inserts a new product', async () => {
  const id = await repo.upsert(sampleProduct);
  expect(id).toBeGreaterThan(0);
  const found = await repo.findById(id);
  expect(found?.title).toBe('测试商品');
  expect(found?.price).toBe(199.9);
});

test('upsert updates an existing product', async () => {
  const id = await repo.upsert(sampleProduct);
  const updated = { ...sampleProduct, price: 299.9 };
  const newId = await repo.upsert(updated);
  expect(newId).toBe(id);
  const found = await repo.findById(id);
  expect(found?.price).toBe(299.9);
});

test('findAll returns all products', async () => {
  const products = await repo.findAll();
  expect(products.length).toBeGreaterThan(0);
});

test('findAll filters by platform', async () => {
  const taobaoProducts = await repo.findAll('taobao');
  taobaoProducts.forEach(p => expect(p.platform).toBe('taobao'));
});