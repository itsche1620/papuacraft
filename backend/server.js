const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
require('dotenv').config();

const db = require('./config/db');
const { verifyToken, isAdmin } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Konfigurasi Upload Gambar (Multer)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const cleanName = file.originalname.toLowerCase().replace(/\s+/g, '-');
    cb(null, Date.now() + '-' + cleanName);
  },
});
const upload = multer({ storage });

// ================== AUTH ROUTES ==================
// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { nama, email, password, no_telepon, alamat } = req.body;
    if (!nama || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    }
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email sudah terdaftar.' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (nama, email, password, no_telepon, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
      [nama, email, hashed, no_telepon || '', alamat || '', 'user']
    );
    // Buat cart otomatis untuk user baru (relasi One-to-One)
    await db.query('INSERT INTO carts (user_id) VALUES (?)', [result.insertId]);
    res.status(201).json({ message: 'Registrasi berhasil! Silakan login.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login (User & Admin)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const token = jwt.sign(
      { id: user.id, nama: user.nama, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        no_telepon: user.no_telepon,
        alamat: user.alamat,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Route sekali pakai untuk membuat akun Admin pertama
app.post('/api/auth/seed-admin', async (req, res) => {
  try {
    const email = 'admin@papuacraft.com';
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.json({ message: 'Akun admin sudah ada: admin@papuacraft.com / admin123' });
    }
    const hashed = await bcrypt.hash('admin123', 10);
    await db.query(
      'INSERT INTO users (nama, email, password, no_telepon, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['Admin PapuaCraft', email, hashed, '081234567890', 'Manokwari, Papua Barat', 'admin']
    );
    res.json({ message: 'Admin berhasil dibuat! Email: admin@papuacraft.com | Password: admin123' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== PUBLIC / PRODUCT ROUTES ==================
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const { search, category_id } = req.query;
    let query = `
      SELECT p.*, c.nama_kategori
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (search) {
      query += ' AND p.nama_produk LIKE ?';
      params.push(`%${search}%`);
    }
    if (category_id) {
      query += ' AND p.category_id = ?';
      params.push(category_id);
    }
    query += ' ORDER BY p.id DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.nama_kategori
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== CART ROUTES (USER) ==================
async function getOrCreateCart(userId) {
  const [carts] = await db.query('SELECT * FROM carts WHERE user_id = ?', [userId]);
  if (carts.length > 0) return carts[0];
  const [result] = await db.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
  return { id: result.insertId, user_id: userId };
}

app.get('/api/cart', verifyToken, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    const [items] = await db.query(
      `SELECT ci.id, ci.jumlah, p.id AS product_id, p.nama_produk, p.harga, p.stok, p.gambar
       FROM carts_item ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = ?`,
      [cart.id]
    );
    const total = items.reduce((sum, item) => sum + Number(item.harga) * item.jumlah, 0);
    res.json({ cart_id: cart.id, items, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/cart', verifyToken, async (req, res) => {
  try {
    const { product_id, jumlah = 1 } = req.body;
    const cart = await getOrCreateCart(req.user.id);
    const [existing] = await db.query(
      'SELECT * FROM carts_item WHERE cart_id = ? AND product_id = ?',
      [cart.id, product_id]
    );
    if (existing.length > 0) {
      await db.query(
        'UPDATE carts_item SET jumlah = jumlah + ? WHERE id = ?',
        [jumlah, existing[0].id]
      );
    } else {
      await db.query(
        'INSERT INTO carts_item (cart_id, product_id, jumlah) VALUES (?, ?, ?)',
        [cart.id, product_id, jumlah]
      );
    }
    res.json({ message: 'Produk berhasil ditambahkan ke keranjang.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/cart/:itemId', verifyToken, async (req, res) => {
  try {
    const { jumlah } = req.body;
    if (jumlah < 1) {
      await db.query('DELETE FROM carts_item WHERE id = ?', [req.params.itemId]);
    } else {
      await db.query('UPDATE carts_item SET jumlah = ? WHERE id = ?', [jumlah, req.params.itemId]);
    }
    res.json({ message: 'Keranjang diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/cart/:itemId', verifyToken, async (req, res) => {
  try {
    await db.query('DELETE FROM carts_item WHERE id = ?', [req.params.itemId]);
    res.json({ message: 'Produk dihapus dari keranjang.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== ORDER & CHECKOUT ROUTES (USER) ==================
app.post('/api/orders', verifyToken, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { nama_penerima, no_telepon, alamat, metode_pembayaran = 'Transfer', items } = req.body;
    if (!nama_penerima || !no_telepon || !alamat || !items || items.length === 0) {
      return res.status(400).json({ message: 'Data checkout tidak lengkap.' });
    }
    await conn.beginTransaction();
    let totalHarga = 0;
    for (const item of items) {
      const [prod] = await conn.query('SELECT harga, stok FROM products WHERE id = ?', [item.product_id]);
      if (prod.length === 0) throw new Error('Produk tidak ditemukan.');
      totalHarga += Number(prod[0].harga) * item.jumlah;
    }

    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, nama_penerima, no_telepon, alamat, total_harga, metode_pembayaran, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, nama_penerima, no_telepon, alamat, totalHarga, metode_pembayaran, 'diproses']
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      const [prod] = await conn.query('SELECT harga FROM products WHERE id = ?', [item.product_id]);
      await conn.query(
        'INSERT INTO orders_items (order_id, product_id, jumlah, harga) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.jumlah, prod[0].harga]
      );
      await conn.query(
        'UPDATE products SET stok = GREATEST(stok - ?, 0) WHERE id = ?',
        [item.jumlah, item.product_id]
      );
    }

    if (req.body.fromCart) {
      const [carts] = await conn.query('SELECT id FROM carts WHERE user_id = ?', [req.user.id]);
      if (carts.length > 0 && Array.isArray(items) && items.length > 0) {
        const checkedProductIds = [
          ...new Set(
            items
              .map((i) => Number(i.product_id))
              .filter((id) => Number.isInteger(id) && id > 0)
          ),
        ];

        if (checkedProductIds.length > 0) {
          const placeholders = checkedProductIds.map(() => '?').join(',');
          await conn.query(
            `DELETE FROM carts_item WHERE cart_id = ? AND product_id IN (${placeholders})`,
            [carts[0].id, ...checkedProductIds]
          );
        }
      }
    }

    await conn.commit();
    res.status(201).json({
      message: `Transaksi menggunakan ${metode_pembayaran} berhasil!`,
      order_id: orderId,
      metode_pembayaran,
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
});

app.get('/api/orders/my', verifyToken, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================== ADMIN ROUTES ==================
app.get('/api/admin/dashboard', verifyToken, isAdmin, async (req, res) => {
  try {
    const [[{ jumlah_produk }]] = await db.query('SELECT COUNT(*) AS jumlah_produk FROM products');
    const [[{ jumlah_pesanan }]] = await db.query('SELECT COUNT(*) AS jumlah_pesanan FROM orders');
    const [[{ jumlah_pelanggan }]] = await db.query("SELECT COUNT(*) AS jumlah_pelanggan FROM users WHERE role = 'user'");
    const [[{ total_penjualan }]] = await db.query('SELECT COALESCE(SUM(total_harga), 0) AS total_penjualan FROM orders');
    res.json({ jumlah_produk, jumlah_pesanan, jumlah_pelanggan, total_penjualan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/admin/products', verifyToken, isAdmin, upload.single('gambar'), async (req, res) => {
  try {
    const { category_id, nama_produk, harga, stok, deskripsi } = req.body;
    const gambar = req.file ? req.file.filename : 'anting-kerang-laut.jpg';
    await db.query(
      'INSERT INTO products (category_id, nama_produk, harga, stok, deskripsi, gambar) VALUES (?, ?, ?, ?, ?, ?)',
      [category_id, nama_produk, harga, stok, deskripsi, gambar]
    );
    res.status(201).json({ message: 'Produk berhasil ditambahkan.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/products/:id', verifyToken, isAdmin, upload.single('gambar'), async (req, res) => {
  try {
    const { category_id, nama_produk, harga, stok, deskripsi } = req.body;
    if (req.file) {
      await db.query(
        'UPDATE products SET category_id=?, nama_produk=?, harga=?, stok=?, deskripsi=?, gambar=? WHERE id=?',
        [category_id, nama_produk, harga, stok, deskripsi, req.file.filename, req.params.id]
      );
    } else {
      await db.query(
        'UPDATE products SET category_id=?, nama_produk=?, harga=?, stok=?, deskripsi=? WHERE id=?',
        [category_id, nama_produk, harga, stok, deskripsi, req.params.id]
      );
    }
    res.json({ message: 'Produk berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/products/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Produk berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/admin/orders', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, u.nama AS nama_user, u.email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/orders/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status pesanan diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/admin/users', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, nama, email, no_telepon, alamat, created_at FROM users WHERE role = 'user' ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server backend berjalan di http://localhost:${PORT}`));