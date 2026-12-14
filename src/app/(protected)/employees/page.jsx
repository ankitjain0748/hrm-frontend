'use client';
import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';

const initialForm = {
  email: '',
  password: '',
  empCode: '',
  fullName: '',
  phone: '',
  department: 'Engineering',
  designation: '',
  salary: '',
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const loadEmployees = async () => {
    try {
      const data = await apiRequest('/employees');
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingId(emp.id);
    setForm({
      email: emp.user?.email || '',
      password: '',
      empCode: emp.empCode,
      fullName: emp.fullName,
      phone: emp.phone || '',
      department: emp.department,
      designation: emp.designation,
      salary: emp.salary,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await apiRequest(`/employees/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await apiRequest('/employees', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setShowModal(false);
      loadEmployees();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee permanently?')) return;
    try {
      await apiRequest(`/employees/${id}`, { method: 'DELETE' });
      loadEmployees();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.fullName.toLowerCase().includes(search.toLowerCase()) ||
      e.empCode.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Employee Management</h1>
        <button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          + Add Employee
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name, code, or department..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full sm:w-80 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
      />

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Department</th>
              <th className="p-3">Designation</th>
              <th className="p-3">Salary</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((emp) => (
              <tr key={emp.id} className="hover:bg-slate-50">
                <td className="p-3 font-medium">{emp.empCode}</td>
                <td className="p-3">{emp.fullName}</td>
                <td className="p-3 text-slate-500">{emp.user?.email}</td>
                <td className="p-3">{emp.department}</td>
                <td className="p-3">{emp.designation}</td>
                <td className="p-3">₹{Number(emp.salary).toLocaleString('en-IN')}</td>
                <td className="p-3 text-right space-x-2">
                  <button onClick={() => openEditModal(emp)} className="text-blue-600 hover:underline">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(emp.id)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="7" className="p-6 text-center text-slate-400">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 w-full max-w-lg space-y-4">
            <h2 className="text-lg font-bold">{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
            {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {!editingId && (
                <>
                  <input
                    required
                    placeholder="Emp Code (e.g. EMP009)"
                    value={form.empCode}
                    onChange={(e) => setForm({ ...form, empCode: e.target.value })}
                    className="border p-2 rounded"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Work Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="border p-2 rounded"
                  />
                  <input
                    type="password"
                    placeholder="Password (default: Welcome@123)"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="border p-2 rounded sm:col-span-2"
                  />
                </>
              )}
              <input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                required
                placeholder="Department"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                required
                placeholder="Designation"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                type="number"
                placeholder="Salary"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className="border p-2 rounded sm:col-span-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
                {editingId ? 'Save Changes' : 'Create Employee'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}