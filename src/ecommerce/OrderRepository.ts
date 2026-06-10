import { getDb } from '../db';
import { StandardOrder, OrderStatus } from '../plugins/platform-core/types';

function esc(str: string): string {
  return str.replace(/'/g, "''");
}

export class OrderRepository {
  async upsert(order: StandardOrder): Promise<number> {
    const db = await getDb();

    const existing = db.exec(
      `SELECT id FROM orders WHERE platform = '${esc(order.platform)}' AND order_id = '${esc(order.orderId)}'`
    );

    const receiverInfoJson = JSON.stringify(order.receiverInfo).replace(/'/g, "''");
    const itemsJson = JSON.stringify(order.items).replace(/'/g, "''");
    const createdAt = order.createdAt || Math.floor(Date.now() / 1000);

    if (existing[0]?.values.length) {
      const id = existing[0].values[0][0] as number;
      db.run(`
        UPDATE orders SET
          status = '${order.status}',
          total_amount = ${order.totalAmount},
          buyer_nick = '${order.buyerNick.replace(/'/g, "''")}',
          receiver_info = '${receiverInfoJson}',
          items = '${itemsJson}',
          updated_at = unixepoch()
        WHERE id = ${id}
      `);
      return id;
    } else {
      db.run(`
        INSERT INTO orders (platform, order_id, status, total_amount, buyer_nick, receiver_info, items, created_at)
        VALUES (
          '${esc(order.platform)}',
          '${esc(order.orderId)}',
          '${order.status}',
          ${order.totalAmount},
          '${order.buyerNick.replace(/'/g, "''")}',
          '${receiverInfoJson}',
          '${itemsJson}',
          ${createdAt}
        )
      `);
      const result = db.exec('SELECT last_insert_rowid()');
      return result[0]?.values[0][0] as number;
    }
  }

  async findAll(platform?: string, status?: OrderStatus): Promise<StandardOrder[]> {
    const db = await getDb();
    let sql = 'SELECT * FROM orders';
    const conditions: string[] = [];
    if (platform) conditions.push(`platform = '${esc(platform)}'`);
    if (status) conditions.push(`status = '${status}'`);
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY created_at DESC';

    const result = db.exec(sql);
    if (!result[0]) return [];
    return result[0].values.map((row: any) => this.rowToOrder(row, result[0].columns));
  }

  private rowToOrder(row: any, columns: string[]): StandardOrder {
    const get = (col: string) => row[columns.indexOf(col)];
    return {
      platform: get('platform') as any,
      orderId: get('order_id'),
      status: get('status') as OrderStatus,
      totalAmount: get('total_amount'),
      buyerNick: get('buyer_nick'),
      receiverInfo: JSON.parse(get('receiver_info') || '{}'),
      items: JSON.parse(get('items') || '[]'),
      createdAt: get('created_at'),
    };
  }
}

export const orderRepository = new OrderRepository();