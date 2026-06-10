import { OrderRepository } from '../OrderRepository';
import { StandardOrder } from '../../plugins/platform-core/types';
import { runMigrations, closeDb } from '../../db';

let repo: OrderRepository;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await runMigrations();
  repo = new OrderRepository();
});

afterAll(async () => {
  await closeDb();
});

const sampleOrder: StandardOrder = {
  platform: 'taobao',
  orderId: 'TB20240610001',
  status: 'paid',
  totalAmount: 299.9,
  buyerNick: '买家123',
  receiverInfo: { name: '张三', phone: '13800138000', address: '北京市朝阳区' },
  items: [{ platformProductId: 'item001', title: '商品A', quantity: 1, price: 299.9 }],
  createdAt: Math.floor(Date.now() / 1000),
};

test('upsert inserts a new order', async () => {
  const id = await repo.upsert(sampleOrder);
  expect(id).toBeGreaterThan(0);
  const orders = await repo.findAll();
  expect(orders[0].orderId).toBe('TB20240610001');
});

test('findAll filters by platform', async () => {
  const taobaoOrders = await repo.findAll('taobao');
  taobaoOrders.forEach(o => expect(o.platform).toBe('taobao'));
});

test('findAll filters by status', async () => {
  const paidOrders = await repo.findAll(undefined, 'paid');
  paidOrders.forEach(o => expect(o.status).toBe('paid'));
});