import { useEffect, useState } from 'react';
import { reportApi } from '../services/api';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [salesReport, setSalesReport] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [customerSales, setCustomerSales] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const fetchReports = async (params = {}) => {
    try {
      setLoading(true);
      const [summaryRes, salesRes, topRes, customerRes] = await Promise.all([
        reportApi.getSummary(),
        reportApi.getSales(params),
        reportApi.getTopProducts(),
        reportApi.getCustomerSales(),
      ]);
      setSummary(summaryRes.data);
      setSalesReport(salesRes.data);
      setTopProducts(topRes.data);
      setCustomerSales(customerRes.data);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Failed to load reports' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    const params = {};
    if (dateRange.startDate && dateRange.endDate) {
      params.startDate = dateRange.startDate;
      params.endDate = dateRange.endDate;
    }
    fetchReports(params);
  };

  const summaryCards = summary
    ? [
        { label: 'Total Customers', value: summary.totalCustomers, color: 'bg-blue-500' },
        { label: 'Total Products', value: summary.totalProducts, color: 'bg-emerald-500' },
        { label: 'Total Sales', value: summary.totalSales, color: 'bg-violet-500' },
        { label: 'Total Revenue', value: `$${summary.totalRevenue.toFixed(2)}`, color: 'bg-amber-500' },
      ]
    : [];

  const salesColumns = [
    { key: 'invoiceNumber', label: 'Invoice' },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => `${row.firstName} ${row.lastName}`,
    },
    { key: 'productName', label: 'Product' },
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

  const productColumns = [
    { key: 'productCode', label: 'Code' },
    { key: 'productName', label: 'Product' },
    { key: 'totalQuantitySold', label: 'Units Sold' },
    {
      key: 'totalRevenue',
      label: 'Revenue',
      render: (row) => `$${parseFloat(row.totalRevenue || 0).toFixed(2)}`,
    },
  ];

  const customerColumns = [
    { key: 'customerNumber', label: 'Customer #' },
    {
      key: 'name',
      label: 'Name',
      render: (row) => `${row.firstName} ${row.lastName}`,
    },
    { key: 'telephone', label: 'Telephone' },
    { key: 'totalPurchases', label: 'Purchases' },
    {
      key: 'totalSpent',
      label: 'Total Spent',
      render: (row) => `$${parseFloat(row.totalSpent).toFixed(2)}`,
    },
  ];

  if (loading && !summary) {
    return <div className="text-center py-12 text-slate-500">Loading reports...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Reports</h2>
        <p className="text-slate-500 text-sm mt-1">View sales analytics and summaries</p>
      </div>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {summaryCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className={`w-10 h-10 ${card.color} rounded-lg mb-3 opacity-90`} />
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleFilter} className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-col sm:flex-row gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg"
        >
          Filter Sales
        </button>
        <button
          type="button"
          onClick={() => {
            setDateRange({ startDate: '', endDate: '' });
            fetchReports();
          }}
          className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg"
        >
          Reset
        </button>
      </form>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Sales Report</h3>
        <DataTable
          columns={salesColumns}
          data={salesReport}
          keyField="invoiceNumber"
          emptyMessage="No sales data for the selected period."
        />
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Top Products</h3>
        <DataTable
          columns={productColumns}
          data={topProducts}
          keyField="productCode"
          emptyMessage="No product sales data available."
        />
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Customer Purchase Summary</h3>
        <DataTable
          columns={customerColumns}
          data={customerSales}
          keyField="customerNumber"
          emptyMessage="No customer purchase data available."
        />
      </section>
    </div>
  );
}
