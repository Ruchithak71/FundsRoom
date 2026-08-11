import { Router, Response } from 'express';
import { pool } from '../db';
import { authenticateToken, requireRoles, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// Get all sales challans
router.get('/', authenticateToken, requireRoles(['Admin', 'Sales', 'Warehouse', 'Accounts']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT sc.id, sc.challan_number, c.name as customer_name, sc.total_quantity, sc.status, sc.created_date 
      FROM sales_challans sc
      LEFT JOIN customers c ON sc.customer_id = c.id
      ORDER BY sc.created_date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching challans' });
  }
});

// Create a new sales challan
router.post('/', authenticateToken, requireRoles(['Admin', 'Sales', 'Warehouse']), async (req: AuthRequest, res: Response): Promise<void> => {
  const { customer_id, product_id, quantity } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Fetch product details
    const prodRes = await client.query('SELECT * FROM products WHERE id = $1', [product_id]);
    if (prodRes.rows.length === 0) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    const product = prodRes.rows[0];

    if (product.current_stock < quantity) {
      res.status(400).json({ message: 'Insufficient stock available' });
      return;
    }

    // 2. Generate Challan Number
    const challanNum = `CHLN-${Date.now().toString().slice(-6)}`;

    // 3. Insert Sales Challan
    const challanRes = await client.query(
      `INSERT INTO sales_challans (challan_number, customer_id, total_quantity, status, created_by)
       VALUES ($1, $2, $3, 'Draft', $4) RETURNING *`,
      [challanNum, customer_id, quantity, req.user?.id || null]
    );
    const challan = challanRes.rows[0];

    // 4. Insert Sales Challan Item
    await client.query(
      `INSERT INTO sales_challan_items (challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [challan.id, product.id, product.name, product.sku, product.unit_price, quantity]
    );

    // 5. Update Product Stock & Log Movement
    await client.query('UPDATE products SET current_stock = current_stock - $1 WHERE id = $2', [quantity, product_id]);
    await client.query(
      `INSERT INTO stock_movement_logs (product_id, quantity_changed, movement_type, reason, created_by)
       VALUES ($1, $2, 'OUT', $3, $4)`,
      [product_id, -quantity, `Sales Challan #${challanNum}`, req.user?.id || null]
    );

    await client.query('COMMIT');
    res.status(201).json(challan);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Failed to create sales challan' });
  } finally {
    client.release();
  }
});

export default router;