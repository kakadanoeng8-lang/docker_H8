const express = require('express');
const mysql = require('mysql2');

const app = express();

app.use(express.json());
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
});

const db = mysql.createPool({
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'kakada',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_NAME || 'product_db'
});

app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/products', (req, res) => {
    const { name, price, quantity = 0, image = '' } = req.body;

    db.query(
        'INSERT INTO products (name, price, quantity, image) VALUES (?, ?, ?, ?)',
        [name, price, quantity, image],
        (err, result) => {
            if (err) return res.status(500).json(err);
            res.status(201).json({ id: result.insertId, name, price, quantity, image });
        }
    );
});

app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, price, quantity = 0, image = '' } = req.body;

    db.query(
        'UPDATE products SET name = ?, price = ?, quantity = ?, image = ? WHERE id = ?',
        [name, price, quantity, image, id],
        (err, result) => {
            if (err) return res.status(500).json(err);
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.json({ id: Number(id), name, price, quantity, image });
        }
    );
});

app.delete('/api/products/:id', (req, res) => {
    db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    });
});

db.query(
    'ALTER TABLE products ADD COLUMN IF NOT EXISTS quantity INT NOT NULL DEFAULT 0',
    (err) => {
        if (err) console.error('Could not ensure quantity column:', err);
    }
);
db.query(
    'ALTER TABLE products ADD COLUMN IF NOT EXISTS image VARCHAR(500)',
    (err) => {
        if (err) console.error('Could not ensure image column:', err);
    }
);

app.listen(3000, '0.0.0.0', () => {
    console.log('Backend running on port 3000');
});
