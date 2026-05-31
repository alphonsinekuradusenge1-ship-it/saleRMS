import { useEffect, useState } from 'react';
import { saleApi, customerApi, productApi } from '../services/api';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';

const paymentMethods = ['Cash', 'Card', 'Mobile Money', 'Bank Transfer'];

const emptyForm = {
  invoiceNumber: '',
  customerNumber: '',
  productCode: '',
  salesDate: new Date().toISOString().split('T')[0],
  paymentMethod: 'Cash',
  totalAmountPaid: '',
  quantity: 1,
};

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [showForm, setShowForm] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [salesRes, customersRes, productsRes] = await Promise.all([
        saleApi.getAll(),
        customerApi.getAll(),
        productApi.getAll(),
      ]);
      setSales(salesRes.data);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Failed to load sales data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'productCode' || name === 'quantity') {
        const product = products.find((p) => p.productCode === (name === 'productCode' ? value : prev.productCode));
        const qty = parseInt(name === 'quantity' ? value : prev.quantity, 10) || 1;
        if (product) {
          updated.totalAmountPaid = (parseFloat(product.unitPrice) * qty).toFixed(2);
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      customerNumber: parseInt(form.customerNumber, 10),
      totalAmountPaid: parseFloat(form.totalAmountPaid),
      quantity: parseInt(form.quantity, 10) || 1,
    };
    try {
      if (editingInvoice) {
        await saleApi.update(editingInvoice, payload);
        setAlert({ type: 'success', message: 'Sale updated successfully' });
      } else {
        await saleApi.create(payload);
        setAlert({ type: 'success', message: 'Sale recorded successfully' });
      }
      setForm(emptyForm);
      setEditingInvoice(null);
      setShowForm(false);
      fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Operation failed' });
    }
  };

  const handleEdit = (sale) => {
    setForm({
      invoiceNumber: sale.invoiceNumber,
      customerNumber: String(sale.customerNumber),
      productCode: sale.productCode,
      salesDate: sale.salesDate?.split('T')[0] || sale.salesDate,
      paymentMethod: sale.paymentMethod,
      totalAmountPaid: sale.totalAmountPaid,
      quantity: sale.quantity || 1,
    });
    setEditingInvoice(sale.invoiceNumber);
    setShowForm(true);
  };

  const handleDelete = async (sale) => {
    if (!window.confirm(`Delete sale invoice ${sale.invoiceNumber}?`)) return;
    try {
      await saleApi.delete(sale.invoiceNumber);
      setAlert({ type: 'success', message: 'Sale deleted successfully' });
      fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Delete failed' });
    }
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #' },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => `${row.firstName} ${row.lastName}`,
    },
    { key: 'productName', label: 'Product' },
    { key: 'quantity', label: 'Qty' },
    {
      key: 'salesDate',
      label: 'Date',
      render: (row) => row.salesDate?.split('T')[0] || row.salesDate,
    },
    { key: 'paymentMethod', label: 'Payment' },
    {
      key: 'totalAmountPaid',
      label: 'Amount',
      render: (row) => `$${parseFloat(row.totalAmountPaid).toFixed(2)}`,
    },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Sales</h2>
          <p className="text-slate-500 text-sm mt-1">Record and manage sales transactions</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm);
            setEditingInvoice(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : '+ New Sale'}
        </button>
      </div>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 mb-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {editingInvoice ? 'Edit Sale' : 'Record New Sale'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
              <input
                name="invoiceNumber"
                value={form.invoiceNumber}
                onChange={handleChange}
                required
                disabled={!!editingInvoice}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Customer</label>
              <select
                name="customerNumber"
                value={form.customerNumber}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.customerNumber} value={c.customerNumber}>
                    {c.firstName} {c.lastName} (#{c.customerNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
              <select
                name="productCode"
                value={form.productCode}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.productCode} value={p.productCode}>
                    {p.productName} (${parseFloat(p.unitPrice).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sales Date</label>
              <input
                name="salesDate"
                type="date"
                value={form.salesDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
              <select
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {paymentMethods.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
              <input
                name="quantity"
                type="number"
                min="1"
                value={form.quantity}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Total Amount ($)</label>
              <input
                name="totalAmountPaid"
                type="number"
                step="0.01"
                min="0"
                value={form.totalAmountPaid}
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
            {editingInvoice ? 'Update' : 'Record'} Sale
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading sales...</div>
      ) : (
        <DataTable
          columns={columns}
          data={sales}
          keyField="invoiceNumber"
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No sales recorded yet. Create your first sale above."
        />
      )}
    </div>
  );
}
