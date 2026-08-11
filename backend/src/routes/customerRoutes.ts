import { Router, Response } from 'express';
import { pool } from '../db';
import { authenticateToken, requireRoles, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// Get all customers
router.get('/', authenticateToken, requireRoles(['Admin', 'Sales', 'Accounts']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching customers' });
  }
});

// Add new customer
router.post('/', authenticateToken, requireRoles(['Admin', 'Sales']), async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, mobile, email, business_name, type, address } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO customers (name, mobile, email, business_name, type, address) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        name, 
        mobile, 
        email || null, 
        business_name || 'N/A', 
        type || 'Retail', 
        address || 'Not Provided'
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding customer' });
  }
});

export default router;