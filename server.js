const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DB_CONFIG = {
  host: process.env.DB_HOST !== undefined ? process.env.DB_HOST : 'localhost',
  port: Number(process.env.DB_PORT !== undefined ? process.env.DB_PORT : 3306),
  user: process.env.DB_USER !== undefined ? process.env.DB_USER : 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'root',
  database: process.env.DB_NAME !== undefined ? process.env.DB_NAME : 'rb_shopping_centre'
};

app.use(cors());
app.use(express.json());

async function createDatabaseIfNeeded() {
  const rootConnection = await mysql.createConnection({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password
  });

  await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\`;`);
  await rootConnection.end();
}

async function getConnection() {
  return mysql.createConnection(DB_CONFIG);
}

async function initSchema() {
  await createDatabaseIfNeeded();
  const connection = await getConnection();

  await connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      contact VARCHAR(50) DEFAULT '',
      role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_email VARCHAR(150) NOT NULL,
      product VARCHAR(150) NOT NULL,
      quantity INT NOT NULL,
      address TEXT NOT NULL,
      total DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_email (user_email)
    )
  `);

  const [rows] = await connection.query(
    'SELECT id FROM users WHERE email = ? AND role = ?',
    ['admin@rbshop.com', 'admin']
  );

  if (!rows.length) {
    await connection.query(
      'INSERT INTO users (name, email, password, contact, role) VALUES (?, ?, ?, ?, ?)',
      ['Admin', 'admin@rbshop.com', 'admin123', '', 'admin']
    );
  }

  await connection.end();
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'RB Shopping Centre API is running' });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const connection = await getConnection();
    const [existing] = await connection.query('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [email]);

    if (existing.length) {
      await connection.end();
      return res.status(409).json({ message: 'User already exists.' });
    }

    const [result] = await connection.query(
      'INSERT INTO users (name, email, password, contact, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, '', 'customer']
    );

    const user = {
      id: result.insertId,
      name,
      email,
      contact: '',
      role: 'customer'
    };

    await connection.end();
    return res.status(201).json({ user });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const connection = await getConnection();
    const [rows] = await connection.query(
      'SELECT id, name, email, contact, role FROM users WHERE LOWER(email) = LOWER(?) AND password = ?',
      [email, password]
    );

    await connection.end();

    if (!rows.length) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.json({ user: rows[0] });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed.', error: error.message });
  }
});

app.put('/api/users/profile', async (req, res) => {
  try {
    const { currentEmail, name, contact, email } = req.body || {};

    if (!currentEmail || !name || !contact || !email) {
      return res.status(400).json({ message: 'All profile fields are required.' });
    }

    const connection = await getConnection();
    const [existing] = await connection.query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND LOWER(email) != LOWER(?)',
      [email, currentEmail]
    );

    if (existing.length) {
      await connection.end();
      return res.status(409).json({ message: 'This email is already in use.' });
    }

    await connection.query(
      'UPDATE users SET name = ?, contact = ?, email = ? WHERE LOWER(email) = LOWER(?)',
      [name, contact, email, currentEmail]
    );

    const [updated] = await connection.query(
      'SELECT id, name, email, contact, role FROM users WHERE LOWER(email) = LOWER(?)',
      [email]
    );

    await connection.end();

    return res.json({ user: updated[0] });
  } catch (error) {
    console.error('Profile update error:', error);
    return res.status(500).json({ message: 'Profile update failed.', error: error.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const { userEmail, role } = req.query;
    const connection = await getConnection();

    if (role === 'admin') {
      const [rows] = await connection.query('SELECT * FROM orders ORDER BY created_at DESC');
      await connection.end();
      return res.json({ orders: rows });
    }

    const [rows] = await connection.query(
      'SELECT * FROM orders WHERE user_email = ? ORDER BY created_at DESC',
      [userEmail || '']
    );

    await connection.end();
    return res.json({ orders: rows });
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ message: 'Could not load orders.', error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { userEmail, product, quantity, address, total } = req.body || {};

    if (!userEmail || !product || !quantity || !address || !total) {
      return res.status(400).json({ message: 'Order details are incomplete.' });
    }

    const connection = await getConnection();
    const [result] = await connection.query(
      'INSERT INTO orders (user_email, product, quantity, address, total) VALUES (?, ?, ?, ?, ?)',
      [userEmail, product, Number(quantity), address, Number(total)]
    );

    await connection.end();

    return res.status(201).json({
      order: {
        id: result.insertId,
        userEmail,
        product,
        quantity: Number(quantity),
        address,
        total: Number(total)
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ message: 'Order failed.', error: error.message });
  }
});

app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (email === 'admin@rbshop.com' && password === 'admin123') {
      return res.json({ user: { id: 1, name: 'Admin', email, role: 'admin' } });
    }

    return res.status(401).json({ message: 'Invalid admin email or password.' });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ message: 'Admin login failed.', error: error.message });
  }
});

async function startServer() {
  try {
    await initSchema();
    app.listen(PORT, () => {
      console.log(`RB Shopping Centre API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database startup failed:', error);
    process.exit(1);
  }
}

startServer();
