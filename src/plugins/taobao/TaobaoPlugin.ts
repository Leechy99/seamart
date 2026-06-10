import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';
import { getDb } from '../../db';

interface TaobaoConfig {
  app_key: string;
  app_secret: string;
  access_token: string;
}

export class TaobaoPlugin extends PlatformPlugin {
  readonly platform = 'taobao';
  readonly displayName = '淘宝/天猫';

  private getConfig(): TaobaoConfig | null {
    // Synchronous helper — sql.js getDb is async so we wrap
    // Note: in practice we'd use a cache, but for MVP return null if not found
    return null; // Will be loaded from DB in async methods
  }

  private async loadConfig(): Promise<TaobaoConfig | null> {
    const db = await getDb();
    const result = db.exec(
      "SELECT app_key, app_secret, access_token FROM platform_configs WHERE platform = 'taobao' AND enabled = 1 LIMIT 1"
    );
    if (!result[0]?.values.length) return null;
    const [app_key, app_secret, access_token] = result[0].values[0];
    return { app_key, app_secret, access_token } as any;
  }

  isConfigured(): boolean {
    // For sync check, we return false (config loaded async)
    // The async methods will check properly
    return false;
  }

  async fetchProducts(): Promise<StandardProduct[]> {
    const config = await this.loadConfig();
    if (!config?.app_key) {
      // MVP: Return mock data when not configured
      return this.getMockProducts();
    }
    // Real implementation would call Taobao TOP API here
    // For MVP, return mock data
    return this.getMockProducts();
  }

  async fetchOrders(status?: string): Promise<StandardOrder[]> {
    const config = await this.loadConfig();
    if (!config?.app_key) {
      // MVP: Return mock data when not configured
      return this.getMockOrders();
    }
    // Real implementation would call Taobao TOP API here
    return this.getMockOrders();
  }

  async syncProduct(productId: string): Promise<StandardProduct> {
    const config = await this.loadConfig();
    if (!config?.app_key) {
      // Return mock product when not configured
      return {
        platform: 'taobao',
        platformProductId: productId,
        title: `商品${productId}`,
        price: 99.9,
        stock: 100,
        sales: 50,
        images: [],
        category: '未分类',
        shopName: '未配置店铺',
      };
    }
    // Real implementation would call Taobao TOP API here
    return {
      platform: 'taobao',
      platformProductId: productId,
      title: `商品${productId}`,
      price: 99.9,
      stock: 100,
      sales: 50,
      images: [],
      category: '未分类',
      shopName: '未配置店铺',
    };
  }

  private getMockProducts(): StandardProduct[] {
    return [
      {
        platform: 'taobao',
        platformProductId: 'mock-item-001',
        title: '夏季新款连衣裙',
        price: 159.0,
        stock: 200,
        sales: 1280,
        images: ['https://img.alicdn.com/mock/001.jpg'],
        category: '女装',
        shopName: '旗舰店铺',
      },
      {
        platform: 'taobao',
        platformProductId: 'mock-item-002',
        title: '男士运动鞋',
        price: 299.0,
        stock: 150,
        sales: 856,
        images: ['https://img.alicdn.com/mock/002.jpg'],
        category: '鞋类',
        shopName: '运动旗舰店',
      },
    ];
  }

  private getMockOrders(): StandardOrder[] {
    const now = Math.floor(Date.now() / 1000);
    return [
      {
        platform: 'taobao',
        orderId: 'TB202406100001',
        status: 'paid',
        totalAmount: 318.0,
        buyerNick: '买家test',
        receiverInfo: {
          name: '张三',
          phone: '138****0001',
          address: '浙江省杭州市西湖区',
        },
        items: [
          {
            platformProductId: 'mock-item-001',
            title: '夏季新款连衣裙',
            quantity: 2,
            price: 159.0,
          },
        ],
        createdAt: now - 3600,
      },
      {
        platform: 'taobao',
        orderId: 'TB202406100002',
        status: 'pending',
        totalAmount: 299.0,
        buyerNick: '买家demo',
        receiverInfo: {
          name: '李四',
          phone: '139****0002',
          address: '北京市朝阳区',
        },
        items: [
          {
            platformProductId: 'mock-item-002',
            title: '男士运动鞋',
            quantity: 1,
            price: 299.0,
          },
        ],
        createdAt: now,
      },
    ];
  }
}
