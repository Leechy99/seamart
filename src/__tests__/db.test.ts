import { getDb, closeDb, runMigrations } from '../db';
import type { SqlValue } from 'sql.js';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  await closeDb();
});

test('creates products and orders tables', async () => {
  await runMigrations();
  const db = await getDb();
  const tables = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table'"
  );
  const tableNames = tables[0]?.values.map((r: SqlValue[]) => r[0]).sort();
  expect(tableNames).toContain('products');
  expect(tableNames).toContain('orders');
  expect(tableNames).toContain('price_history');
  expect(tableNames).toContain('platform_configs');
  expect(tableNames).toContain('model_configs');
});

test('inserts and retrieves a product', async () => {
  await runMigrations();
  const db = await getDb();
  db.run(`
    INSERT INTO products (platform, platform_product_id, title, price, stock, sales)
    VALUES ('taobao', 'item123', '测试商品', 99.9, 100, 500)
  `);
  const result = db.exec("SELECT * FROM products WHERE platform_product_id = 'item123'");
  const row = result[0]?.values[0];
  expect(row).toBeDefined();
  expect(row[3]).toBe('测试商品'); // title column
  expect(row[4]).toBe(99.9); // price column
});

test('unique constraint prevents duplicate platform product ids', async () => {
  await runMigrations();
  const db = await getDb();
  db.run(`
    INSERT INTO products (platform, platform_product_id, title, price)
    VALUES ('taobao', 'item456', '商品A', 10)
  `);
  expect(() => {
    db.run(`
      INSERT INTO products (platform, platform_product_id, title, price)
      VALUES ('taobao', 'item456', '商品B', 20)
    `);
  }).toThrow();
});
