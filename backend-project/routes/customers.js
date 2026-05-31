const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Customer ORDER BY customerNumber DESC'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Customer WHERE customerNumber = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  const { firstName, lastName, telephone, address } = req.body;
  if (!firstName || !lastName || !telephone || !address) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO Customer (firstName, lastName, telephone, address) VALUES (?, ?, ?, ?)',
      [firstName, lastName, telephone, address]
    );
    res.status(201).json({
      customerNumber: result.insertId,
      firstName,
      lastName,
      telephone,
      address,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  const { firstName, lastName, telephone, address } = req.body;
  if (!firstName || !lastName || !telephone || !address) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE Customer SET firstName=?, lastName=?, telephone=?, address=? WHERE customerNumber=?',
      [firstName, lastName, telephone, address, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({ customerNumber: req.params.id, firstName, lastName, telephone, address });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [sales] = await pool.query(
      'SELECT invoiceNumber FROM Sale WHERE customerNumber = ? LIMIT 1',
      [req.params.id]
    );
    if (sales.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete customer with existing sales records',
      });
    }
    const [result] = await pool.query(
      'DELETE FROM Customer WHERE customerNumber = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
