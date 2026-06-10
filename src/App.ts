import * as http from 'http';
import { URL } from 'url';
import { productRepository } from './ecommerce/ProductRepository';
import { orderRepository } from './ecommerce/OrderRepository';
import { pluginRegistry } from './plugins/PluginRegistry';
import { modelManager } from './ai/ModelManager';
import { ChatMessage } from './ai/interfaces';
import { isOrderStatus } from './plugins/platform-core/types';

let _server: http.Server | null = null;

function sendJson(res: http.ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

export async function bootstrapApp(): Promise<http.Server> {
  const port = parseInt(process.env.PORT || '3000', 10);

  _server = http.createServer(async (req, res) => {
    // CORS preflight
    if (req.method === 'OPTIONS') {
      sendJson(res, 204, '');
      return;
    }

    const url = new URL(req.url!, `http://localhost:${port}`);
    const pathname = url.pathname;

    try {
      // GET /api/products
      if (pathname === '/api/products' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const products = await productRepository.findAll(platform);
        sendJson(res, 200, { success: true, data: products });
        return;
      }

      // POST /api/products/sync
      if (pathname === '/api/products/sync' && req.method === 'POST') {
        let body: { platform?: string };
        try {
          body = JSON.parse(await parseBody(req));
        } catch {
          sendJson(res, 400, { success: false, error: 'Invalid JSON body' });
          return;
        }
        const { platform } = body;
        if (!platform) {
          sendJson(res, 400, { success: false, error: 'platform is required' });
          return;
        }
        const plugin = pluginRegistry.get(platform);
        if (!plugin) {
          sendJson(res, 404, { success: false, error: `Unknown platform: ${platform}` });
          return;
        }
        const products = await plugin.fetchProducts();
        for (const p of products) {
          await productRepository.upsert(p);
        }
        sendJson(res, 200, { success: true, synced: products.length });
        return;
      }

      // GET /api/orders
      if (pathname === '/api/orders' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const status = url.searchParams.get('status') || undefined;
        const orders = await orderRepository.findAll(platform, status && isOrderStatus(status) ? status : undefined);
        sendJson(res, 200, { success: true, data: orders });
        return;
      }

      // POST /api/ai/chat
      if (pathname === '/api/ai/chat' && req.method === 'POST') {
        let body: { provider?: string; messages?: unknown };
        try {
          body = JSON.parse(await parseBody(req));
        } catch {
          sendJson(res, 400, { success: false, error: 'Invalid JSON body' });
          return;
        }
        const { provider, messages } = body;
        if (!provider || !Array.isArray(messages)) {
          sendJson(res, 400, { success: false, error: 'provider and messages are required' });
          return;
        }
        const result = await modelManager.chat(provider, messages);
        sendJson(res, 200, { success: true, data: result });
        return;
      }

      // GET /api/platforms
      if (pathname === '/api/platforms' && req.method === 'GET') {
        const plugins = pluginRegistry.list();
        sendJson(res, 200, {
          success: true,
          data: plugins.map(p => ({
            platform: p.platform,
            displayName: p.displayName,
            configured: p.isConfigured(),
          })),
        });
        return;
      }

      // GET /api/models
      if (pathname === '/api/models' && req.method === 'GET') {
        const configured = modelManager.listConfigured();
        sendJson(res, 200, { success: true, data: configured });
        return;
      }

      // Health check
      if (pathname === '/health' && req.method === 'GET') {
        sendJson(res, 200, { status: 'ok', app: 'xiaolongxia' });
        return;
      }

      // 404
      sendJson(res, 404, { success: false, error: 'Not found' });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[API Error] ${req.method} ${pathname}:`, message);
      sendJson(res, 500, { success: false, error: message });
    }
  });

  _server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Set PORT env variable to a different port.`);
    } else {
      console.error('Server error:', err);
    }
    process.exit(1);
  });

  return new Promise((resolve) => {
    _server!.listen(port, () => {
      console.log(`小龙虾电商版 running at http://localhost:${port}`);
      resolve(_server!);
    });
  });
}

export function getServer(): http.Server | null {
  return _server;
}
