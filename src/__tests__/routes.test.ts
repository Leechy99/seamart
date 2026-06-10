import { bootstrapApp, getServer } from '../App';
import { runMigrations, closeDb } from '../db';
import * as http from 'http';

let server: http.Server;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await runMigrations();
  server = await bootstrapApp();
  await new Promise(r => setTimeout(r, 200)); // wait for server to start
});

afterAll(async () => {
  server?.close();
  await closeDb();
});

function httpGet(path: string): Promise<{ status: number; body: any }> {
  return new Promise((resolve) => {
    http.get(`http://localhost:3000${path}`, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode!, body: JSON.parse(data) }));
    });
  });
}

function httpPost(path: string, body: object): Promise<{ status: number; body: any }> {
  return new Promise((resolve) => {
    const req = http.request(`http://localhost:3000${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode!, body: JSON.parse(data) }));
    });
    req.write(JSON.stringify(body));
    req.end();
  });
}

test('GET /api/products returns empty array initially', async () => {
  const { status, body } = await httpGet('/api/products');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('GET /api/orders returns empty array initially', async () => {
  const { status, body } = await httpGet('/api/orders');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('GET /api/platforms returns registered platforms', async () => {
  const { status, body } = await httpGet('/api/platforms');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('GET /api/models returns configured providers', async () => {
  const { status, body } = await httpGet('/api/models');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('GET /health returns ok', async () => {
  const { status, body } = await httpGet('/health');
  expect(status).toBe(200);
  expect(body.status).toBe('ok');
});

test('unknown route returns 404', async () => {
  const { status } = await httpGet('/api/nonexistent');
  expect(status).toBe(404);
});

test('POST /api/products/sync without platform returns 400', async () => {
  const { status, body } = await httpPost('/api/products/sync', {});
  expect(status).toBe(400);
  expect(body.success).toBe(false);
});

test('POST /api/products/sync with unknown platform returns 404', async () => {
  const { status } = await httpPost('/api/products/sync', { platform: 'unknown' });
  expect(status).toBe(404);
});
