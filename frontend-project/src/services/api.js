import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const customerApi = {
  getAll: () => api.get('/customers'),
  getOne: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const productApi = {
  getAll: () => api.get('/products'),
  getOne: (code) => api.get(`/products/${code}`),
  create: (data) => api.post('/products', data),
  update: (code, data) => api.put(`/products/${code}`, data),
  delete: (code) => api.delete(`/products/${code}`),
};

export const saleApi = {
  getAll: () => api.get('/sales'),
  getOne: (invoice) => api.get(`/sales/${invoice}`),
  create: (data) => api.post('/sales', data),
  update: (invoice, data) => api.put(`/sales/${invoice}`, data),
  delete: (invoice) => api.delete(`/sales/${invoice}`),
};

export const reportApi = {
  getSummary: () => api.get('/reports/summary'),
  getSales: (params) => api.get('/reports/sales', { params }),
  getTopProducts: () => api.get('/reports/top-products'),
  getCustomerSales: () => api.get('/reports/customer-sales'),
};

export default api;
