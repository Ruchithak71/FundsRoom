import { pool } from './db';
import bcrypt from 'bcryptjs';

async function seedUsers() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = [
      { name: 'Admin User', email: 'admin@erp.com', role: 'Admin' },
      { name: 'Sales Rep', email: 'sales@erp.com', role: 'Sales' },
      { name: 'Warehouse Manager', email: 'warehouse@erp.com', role: 'Warehouse' },
      { name: 'Accountant', email: 'accounts@erp.com', role: 'Accounts' },
    ];

    for (const u of users) {
      await pool.query(
        `INSERT INTO users (name, email, password_hash, role) 
         VALUES ($1, $2, $3, $4::user_role)
         ON CONFLICT (email) 
         DO UPDATE SET password_hash = EXCLUDED.password_hash`,
        [u.name, u.email, hashedPassword, u.role]
      );
    }

    console.log('SUCCESS: All 4 demo users seeded with password: password123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
}

seedUsers();