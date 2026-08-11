import { Router, Response } from 'express';
import { pool } from '../db';
import { authenticateToken, requireRoles, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// Get inventory items
router.get('/', authenticateToken, requireRoles(['Admin', 'Warehouse', 'Sales', 'Accounts']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY name ASC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

// Add new product
router.post('/', authenticateToken, requireRoles(['Admin', 'Warehouse']), async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, sku, category, unit_price, current_stock } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO products (name, sku, category, unit_price, current_stock) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        name, 
        sku, 
        category || 'General', 
        unit_price || 0.00, 
        current_stock || 0
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding product' });
  }
});

export default router;