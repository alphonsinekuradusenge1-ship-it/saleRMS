const express = require('express');
const cors = require('cors');
require('dotenv').config();

const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');
const saleRoutes = require('./routes/sales');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SRMS API is running' });
});

app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/reports', reportRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Serve React build in production (SPA fallback)
if (process.env.NODE_ENV === 'production') {
  try {
    const path = require('path');
    const fs = require('fs');
    const clientBuildPath = path.join(__dirname, '..', 'frontend-project', 'dist');

    if (fs.existsSync(clientBuildPath)) {
      app.use(express.static(clientBuildPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(clientBuildPath, 'index.html'));
      });
    }
  } catch (e) {
    console.error('Failed to configure React static serving:', e.message);
  }
}

app.listen(PORT, () => {
  console.log(`SRMS backend running on http://localhost:${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other process or set PORT in .env to a different value.`);
  } else {
    console.error('Failed to start server:', err.message);
  }
  process.exit(1);
});

