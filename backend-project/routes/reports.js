const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/summary', async (req, res) => {
  try {
    const [[customers]] = await pool.query('SELECT COUNT(*) AS total FROM Customer');
    const [[products]] = await pool.query('SELECT COUNT(*) AS total FROM Product');
    const [[sales]] = await pool.query('SELECT COUNT(*) AS total FROM Sale');
    const [[revenue]] = await pool.query(
      'SELECT COALESCE(SUM(totalAmountPaid), 0) AS total FROM Sale'
    );

    res.json({
      totalCustomers: customers.total,
      totalProducts: products.total,
      totalSales: sales.total,
      totalRevenue: parseFloat(revenue.total),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/sales', async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    let query = `
      SELECT s.invoiceNumber, s.salesDate, s.paymentMethod, s.totalAmountPaid, s.quantity,
             c.customerNumber, c.firstName, c.lastName,
             p.productCode, p.productName, p.unitPrice
      FROM Sale s
      JOIN Customer c ON s.customerNumber = c.customerNumber
      JOIN Product p ON s.productCode = p.productCode
    `;
    const params = [];

    if (startDate && endDate) {
      query += ' WHERE s.salesDate BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    query += ' ORDER BY s.salesDate DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/top-products', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.productCode, p.productName, p.unitPrice,
             SUM(s.quantity) AS totalQuantitySold,
             SUM(s.totalAmountPaid) AS totalRevenue
      FROM Product p
      LEFT JOIN Sale s ON p.productCode = s.productCode
      GROUP BY p.productCode, p.productName, p.unitPrice
      ORDER BY totalQuantitySold DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/customer-sales', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.customerNumber, c.firstName, c.lastName, c.telephone,
             COUNT(s.invoiceNumber) AS totalPurchases,
             COALESCE(SUM(s.totalAmountPaid), 0) AS totalSpent
      FROM Customer c
      LEFT JOIN Sale s ON c.customerNumber = s.customerNumber
      GROUP BY c.customerNumber, c.firstName, c.lastName, c.telephone
      ORDER BY totalSpent DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
