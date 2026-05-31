import { useEffect, useState } from 'react';
import { customerApi } from '../services/api';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';

const emptyForm = { firstName: '', lastName: '', telephone: '', address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [showForm, setShowForm] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data } = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Failed to load customers' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await customerApi.update(editingId, form);
        setAlert({ type: 'success', message: 'Customer updated successfully' });
      } else {
        await customerApi.create(form);
        setAlert({ type: 'success', message: 'Customer created successfully' });
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Operation failed' });
    }
  };

  const handleEdit = (customer) => {
    setForm({
      firstName: customer.firstName,
      lastName: customer.lastName,
      telephone: customer.telephone,
      address: customer.address,
    });
    setEditingId(customer.customerNumber);
    setShowForm(true);
  };

  const handleDelete = async (customer) => {
    if (!window.confirm(`Delete customer ${customer.firstName} ${customer.lastName}?`)) return;
    try {
      await customerApi.delete(customer.customerNumber);
      setAlert({ type: 'success', message: 'Customer deleted successfully' });
      fetchCustomers();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.error || 'Delete failed' });
    }
  };

  const columns = [
    { key: 'customerNumber', label: 'Customer #' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'telephone', label: 'Telephone' },
    { key: 'address', label: 'Address' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Customers</h2>
          <p className="text-slate-500 text-sm mt-1">Manage customer records</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 mb-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {editingId ? 'Edit Customer' : 'New Customer'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['firstName', 'lastName', 'telephone', 'address'].map((field) => (
              <div key={field} className={field === 'address' ? 'sm:col-span-2' : ''}>
                <label className="block text-sm font-medium text-slate-700 mb-1 capitalize">
                  {field.replace(/([A-Z])/g, ' $1')}
                </label>
                <input
                  name={field}
                  value={form[field]}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="mt-4 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg"
          >
            {editingId ? 'Update' : 'Save'} Customer
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading customers...</div>
      ) : (
        <DataTable
          columns={columns}
          data={customers}
          keyField="customerNumber"
          onEdit={handleEdit}
          onDelete={handleDelete}
          emptyMessage="No customers yet. Add your first customer above."
        />
      )}
    </div>
  );
}
