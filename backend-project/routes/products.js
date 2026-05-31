const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Product ORDER BY productCode'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Product WHERE productCode = ?',
      [req.params.code]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  const { productCode, productName, quantitySold, unitPrice } = req.body;
  if (!productCode || !productName || unitPrice == null) {
    return res.status(400).json({ error: 'productCode, productName, and unitPrice are required' });
  }
  try {
    await pool.query(
      'INSERT INTO Product (productCode, productName, quantitySold, unitPrice) VALUES (?, ?, ?, ?)',
      [productCode, productName, quantitySold || 0, unitPrice]
    );
    res.status(201).json({ productCode, productName, quantitySold: quantitySold || 0, unitPrice });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Product code already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

router.put('/:code', async (req, res) => {
  const { productName, quantitySold, unitPrice } = req.body;
  if (!productName || unitPrice == null) {
    return res.status(400).json({ error: 'productName and unitPrice are required' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE Product SET productName=?, quantitySold=?, unitPrice=? WHERE productCode=?',
      [productName, quantitySold ?? 0, unitPrice, req.params.code]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({
      productCode: req.params.code,
      productName,
      quantitySold: quantitySold ?? 0,
      unitPrice,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:code', async (req, res) => {
  try {
    const [sales] = await pool.query(
      'SELECT invoiceNumber FROM Sale WHERE productCode = ? LIMIT 1',
      [req.params.code]
    );
    if (sales.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete product with existing sales records',
      });
    }
    const [result] = await pool.query(
      'DELETE FROM Product WHERE productCode = ?',
      [req.params.code]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
