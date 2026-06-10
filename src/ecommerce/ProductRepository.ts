import { getDb } from '../db';
import { StandardProduct } from '../plugins/platform-core/types';

function esc(str: string): string {
  return str.replace(/'/g, "''");
}

export class ProductRepository {
  async upsert(product: StandardProduct): Promise<number> {
    const db = await getDb();

    // Check if exists
    const existing = db.exec(
      `SELECT id FROM products WHERE platform = '${esc(product.platform)}' AND platform_product_id = '${esc(product.platformProductId)}'`
    );

    if (existing[0]?.values.length) {
      const id = existing[0].values[0][0] as number;
      db.run(`
        UPDATE products SET
          title = '${product.title.replace(/'/g, "''")}',
          price = ${product.price},
          stock = ${product.stock},
          sales = ${product.sales},
          images = '${JSON.stringify(product.images).replace(/'/g, "''")}',
          category = '${product.category.replace(/'/g, "''")}',
          shop_name = '${product.shopName.replace(/'/g, "''")}',
          updated_at = unixepoch()
        WHERE id = ${id}
      `);
      // Record price history
      db.run(`INSERT INTO price_history (product_id, price) VALUES (${id}, ${product.price})`);
      return id;
    } else {
      db.run(`
        INSERT INTO products (platform, platform_product_id, title, price, stock, sales, images, category, shop_name)
        VALUES (
          '${esc(product.platform)}',
          '${esc(product.platformProductId)}',
          '${product.title.replace(/'/g, "''")}',
          ${product.price},
          ${product.stock},
          ${product.sales},
          '${JSON.stringify(product.images).replace(/'/g, "''")}',
          '${product.category.replace(/'/g, "''")}',
          '${product.shopName.replace(/'/g, "''")}'
        )
      `);
      const result = db.exec('SELECT last_insert_rowid()');
      const id = result[0]?.values[0][0] as number;
      db.run(`INSERT INTO price_history (product_id, price) VALUES (${id}, ${product.price})`);
      return id;
    }
  }

  async findAll(platform?: string): Promise<StandardProduct[]> {
    const db = await getDb();
    const sql = platform
      ? `SELECT * FROM products WHERE platform = '${esc(platform)}' ORDER BY updated_at DESC`
      : `SELECT * FROM products ORDER BY updated_at DESC`;
    const result = db.exec(sql);
    if (!result[0]) return [];
    return result[0].values.map((row: any) => this.rowToProduct(row, result[0].columns));
  }

  async findById(id: number): Promise<StandardProduct | null> {
    const db = await getDb();
    const result = db.exec(`SELECT * FROM products WHERE id = ${id}`);
    if (!result[0]?.values.length) return null;
    return this.rowToProduct(result[0].values[0] as any, result[0].columns);
  }

  private rowToProduct(row: any, columns: string[]): StandardProduct {
    const get = (col: string) => row[columns.indexOf(col)];
    return {
      platform: get('platform') as any,
      platformProductId: get('platform_product_id'),
      title: get('title'),
      price: get('price'),
      stock: get('stock'),
      sales: get('sales'),
      images: JSON.parse(get('images') || '[]'),
      category: get('category'),
      shopName: get('shop_name'),
    };
  }
}

export const productRepository = new ProductRepository();