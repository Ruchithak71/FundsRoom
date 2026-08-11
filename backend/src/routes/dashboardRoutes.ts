import { Router, Response } from 'express';
import { pool } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

router.get('/stats', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const custCount = await pool.query('SELECT COUNT(*) FROM customers');
    const prodCount = await pool.query('SELECT COUNT(*) FROM products');
    const challanCount = await pool.query("SELECT COUNT(*) FROM sales_challans WHERE status = 'Draft'");
    const lowStockCount = await pool.query('SELECT COUNT(*) FROM products WHERE current_stock <= min_stock_alert');

    res.json({
      totalCustomers: parseInt(custCount.rows[0].count),
      activeProducts: parseInt(prodCount.rows[0].count),
      pendingChallans: parseInt(challanCount.rows[0].count),
      lowStockItems: parseInt(lowStockCount.rows[0].count),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

export default router;