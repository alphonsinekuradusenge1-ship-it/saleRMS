import { useEffect, useState } from 'react';
import { productApi } from '../services/api';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';

const emptyForm = { productCode: '', productName: '', quantitySold: 0, unitPrice: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingCode, setEditingCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [showForm, setShowForm] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await productApi.getAll();
      setProducts(data);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Failed to load products' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      quantitySold: parseInt(form.quantitySold, 10) || 0,
      unitPrice: parseFloat(form.unitPrice),
    };
    try {
      if (editingCode) {
        await productApi.update(editingCode, payload);
        setAlert({ type: 'success', message: 'Product updated successfully' });
      } else {
        await productApi.create(payload);
        setAlert({ type: 'success', message: 'Product created successfully' });
      }
      setForm(emptyForm);
      setEditingCode(null);
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Operation failed' });
    }
  };

  const handleEdit = (product) => {
    setForm({
      productCode: product.productCode,
      productName: product.productName,
      quantitySold: product.quantitySold,
      unitPrice: product.unitPrice,
    });
    setEditingCode(product.productCode);
    setShowForm(true);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete product ${product.productName}?`)) return;
    try {
      await productApi.delete(product.productCode);
      setAlert({ type: 'success', message: 'Product deleted successfully' });
      fetchProducts();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Delete failed' });
    }
  };

  const columns = [
    { key: 'productCode', label: 'Code' },
    { key: 'productName', label: 'Product Name' },
    { key: 'quantitySold', label: 'Qty Sold' },
    {
      key: 'unitPrice',
      label: 'Unit Price',
      render: (row) => `$${parseFloat(row.unitPrice).toFixed(2)}`,
    },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Products</h2>
          <p className="text-slate-500 text-sm mt-1">Manage product inventory and pricing</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm);
            setEditingCode(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 mb-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {editingCode ? 'Edit Product' : 'New Product'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Code</label>
              <input
                name="productCode"
                value={form.productCode}
                onChange={handleChange}
                required
                disabled={!!editingCode}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
              <input
                name="productName"
                value={form.productName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity Sold</label>
              <input
                name="quantitySold"
                type="number"
                min="0"
                value={form.quantitySold}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Unit Price ($)</label>
              <input
                name="unitPrice"
                type="number"
                step="0.01"
                min="0"
                value={form.unitPrice}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg"
          >
            {editingCode ? 'Update' : 'Save'} Product
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading products...</div>
      ) : (
        <DataTable
          columns={columns}
          data={products}
          keyField="productCode"
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No products yet. Add your first product above."
        />
      )}
    </div>
  );
}
