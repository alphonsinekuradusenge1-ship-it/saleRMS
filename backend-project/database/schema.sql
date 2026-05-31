-- Sales Record Management System (SRMS) Database Schema
-- Run this script to create the SRMS database and tables

CREATE DATABASE IF NOT EXISTS SRMS;
USE SRMS;

-- Customer Table
-- PK: customerNumber
CREATE TABLE IF NOT EXISTS Customer (
  customerNumber INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  telephone VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Table
-- PK: productCode
CREATE TABLE IF NOT EXISTS Product (
  productCode VARCHAR(20) PRIMARY KEY,
  productName VARCHAR(150) NOT NULL,
  quantitySold INT NOT NULL DEFAULT 0,
  unitPrice DECIMAL(10, 2) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sale Table
-- PK: invoiceNumber
-- FK: customerNumber -> Customer(customerNumber)
-- FK: productCode -> Product(productCode)
CREATE TABLE IF NOT EXISTS Sale (
  invoiceNumber VARCHAR(30) PRIMARY KEY,
  customerNumber INT NOT NULL,
  productCode VARCHAR(20) NOT NULL,
  salesDate DATE NOT NULL,
  paymentMethod ENUM('Cash', 'Card', 'Mobile Money', 'Bank Transfer') NOT NULL,
  totalAmountPaid DECIMAL(12, 2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sale_customer
    FOREIGN KEY (customerNumber) REFERENCES Customer(customerNumber)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sale_product
    FOREIGN KEY (productCode) REFERENCES Product(productCode)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Sample data (optional)
INSERT INTO Customer (firstName, lastName, telephone, address) VALUES
  ('John', 'Doe', '555-0101', '123 Main St, Cityville'),
  ('Jane', 'Smith', '555-0102', '456 Oak Ave, Townsburg');

INSERT INTO Product (productCode, productName, quantitySold, unitPrice) VALUES
  ('P001', 'Laptop', 0, 999.99),
  ('P002', 'Wireless Mouse', 0, 29.99),
  ('P003', 'USB Keyboard', 0, 49.99);
