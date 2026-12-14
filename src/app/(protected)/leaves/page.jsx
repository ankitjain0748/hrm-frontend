'use client';
import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';

export default function LeavesPage() {
  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({
    leaveType: 'CASUAL',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [msg, setMsg] = useState('');

  const loadLeaves = async () => {
    try {
      const data = await apiRequest('/leaves');
      setLeaves(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(saved);
    loadLeaves();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest('/leaves', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setForm({ leaveType: 'CASUAL', startDate: '', endDate: '', reason: '' });
      setMsg('Leave request submitted successfully!');
      loadLeaves();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await apiRequest(`/leaves/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadLeaves();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Leave Management</h1>

      {/* Employee Apply Leave Form */}
      {user?.role === 'EMPLOYEE' && (
        <form onSubmit={handleApply} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-semibold text-slate-800">Apply for Leave</h2>
          {msg && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">{msg}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-slate-600 mb-1">Leave Type</label>
              <select
                value={form.leaveType}
                onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                className="w-full border rounded-lg p-2"
              >
                <option value="CASUAL">Casual Leave</option>
                <option value="SICK">Sick Leave</option>
                <option value="PAID">Paid Leave</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full border rounded-lg p-2"
              />
            </div>
            <div>
              <label className="block text-slate-600 mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full border rounded-lg p-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Reason</label>
            <textarea
              required
              rows="2"
              placeholder="Reason for leave..."
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full border rounded-lg p-2 text-sm"
            />
          </div>

          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium">
            Submit Leave Request
          </button>
        </form>
      )}

      {/* Leave Requests Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              {user?.role === 'ADMIN' && <th className="p-3">Employee</th>}
              <th className="p-3">Type</th>
              <th className="p-3">Dates</th>
              <th className="p-3">Reason</th>
              <th className="p-3">Status</th>
              {user?.role === 'ADMIN' && <th className="p-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {leaves.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                {user?.role === 'ADMIN' && (
                  <td className="p-3">
                    <p className="font-medium">{l.employee?.fullName}</p>
                    <p className="text-xs text-slate-500">{l.employee?.empCode} • {l.employee?.department}</p>
                  </td>
                )}
                <td className="p-3 font-medium">{l.leaveType}</td>
                <td className="p-3">
                  {new Date(l.startDate).toLocaleDateString('en-IN')} – {new Date(l.endDate).toLocaleDateString('en-IN')}
                </td>
                <td className="p-3 max-w-xs truncate">{l.reason}</td>
                <td className="p-3">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      l.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700'
                        : l.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {l.status}
                  </span>
                </td>
                {user?.role === 'ADMIN' && (
                  <td className="p-3 text-right space-x-2">
                    {l.status === 'PENDING' ? (
                      <>
                        <button
                          onClick={() => handleStatusChange(l.id, 'APPROVED')}
                          className="bg-green-600 text-white text-xs px-3 py-1.5 rounded hover:bg-green-700"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusChange(l.id, 'REJECTED')}
                          className="bg-red-600 text-white text-xs px-3 py-1.5 rounded hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">Reviewed</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {leaves.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-slate-400">No leave requests found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}