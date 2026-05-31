const express = require('express');
const router = express.Router();
const pool = require('../config/db');

const saleSelect = `
  SELECT s.invoiceNumber, s.customerNumber, s.productCode, s.salesDate,
         s.paymentMethod, s.totalAmountPaid, s.quantity,
         c.firstName, c.lastName, c.telephone,
         p.productName, p.unitPrice
  FROM Sale s
  JOIN Customer c ON s.customerNumber = c.customerNumber
  JOIN Product p ON s.productCode = p.productCode
`;

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`${saleSelect} ORDER BY s.salesDate DESC`);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:invoice', async (req, res) => {
  try {
    const [rows] = await pool.query(`${saleSelect} WHERE s.invoiceNumber = ?`, [
      req.params.invoice,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  const {
    invoiceNumber,
    customerNumber,
    productCode,
    salesDate,
    paymentMethod,
    totalAmountPaid,
    quantity,
  } = req.body;

  if (
    !invoiceNumber ||
    !customerNumber ||
    !productCode ||
    !salesDate ||
    !paymentMethod ||
    totalAmountPaid == null
  ) {
    return res.status(400).json({ error: 'All sale fields are required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT invoiceNumber FROM Sale WHERE invoiceNumber = ?',
      [invoiceNumber]
    );
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'Invoice number already exists' });
    }

    const qty = quantity || 1;
    await connection.query(
      `INSERT INTO Sale (invoiceNumber, customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid, quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [invoiceNumber, customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid, qty]
    );

    await connection.query(
      'UPDATE Product SET quantitySold = quantitySold + ? WHERE productCode = ?',
      [qty, productCode]
    );

    await connection.commit();
    res.status(201).json({
      invoiceNumber,
      customerNumber,
      productCode,
      salesDate,
      paymentMethod,
      totalAmountPaid,
      quantity: qty,
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

router.put('/:invoice', async (req, res) => {
  const {
    customerNumber,
    productCode,
    salesDate,
    paymentMethod,
    totalAmountPaid,
    quantity,
  } = req.body;

  if (
    !customerNumber ||
    !productCode ||
    !salesDate ||
    !paymentMethod ||
    totalAmountPaid == null
  ) {
    return res.status(400).json({ error: 'All sale fields are required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT productCode, quantity FROM Sale WHERE invoiceNumber = ?',
      [req.params.invoice]
    );
    if (existing.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Sale not found' });
    }

    const oldSale = existing[0];
    const newQty = quantity || 1;

    await connection.query(
      'UPDATE Product SET quantitySold = quantitySold - ? WHERE productCode = ?',
      [oldSale.quantity, oldSale.productCode]
    );

    await connection.query(
      `UPDATE Sale SET customerNumber=?, productCode=?, salesDate=?, paymentMethod=?, totalAmountPaid=?, quantity=?
       WHERE invoiceNumber=?`,
      [customerNumber, productCode, salesDate, paymentMethod, totalAmountPaid, newQty, req.params.invoice]
    );

    await connection.query(
      'UPDATE Product SET quantitySold = quantitySold + ? WHERE productCode = ?',
      [newQty, productCode]
    );

    await connection.commit();
    res.json({
      invoiceNumber: req.params.invoice,
      customerNumber,
      productCode,
      salesDate,
      paymentMethod,
      totalAmountPaid,
      quantity: newQty,
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

router.delete('/:invoice', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT productCode, quantity FROM Sale WHERE invoiceNumber = ?',
      [req.params.invoice]
    );
    if (existing.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Sale not found' });
    }

    const sale = existing[0];
    await connection.query(
      'UPDATE Product SET quantitySold = quantitySold - ? WHERE productCode = ?',
      [sale.quantity, sale.productCode]
    );

    await connection.query('DELETE FROM Sale WHERE invoiceNumber = ?', [
      req.params.invoice,
    ]);

    await connection.commit();
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;
