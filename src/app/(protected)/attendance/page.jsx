'use client';
import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';

export default function AttendancePage() {
  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [msg, setMsg] = useState('');

  const fetchAttendance = async (role, date) => {
    try {
      const endpoint = role === 'ADMIN' ? `/attendance?date=${date}` : '/attendance';
      const data = await apiRequest(endpoint);
      setRecords(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(saved);
    fetchAttendance(saved.role, selectedDate);
  }, [selectedDate]);

  const markMyAttendance = async (status) => {
    try {
      await apiRequest('/attendance/mark', {
        method: 'POST',
        body: JSON.stringify({ status, date: new Date().toISOString().split('T')[0] }),
      });
      setMsg(`Attendance marked as ${status}!`);
      fetchAttendance(user.role, selectedDate);
    } catch (err) {
      alert(err.message);
    }
  };

  const adminMarkAttendance = async (employeeId, status) => {
    try {
      await apiRequest('/attendance/mark', {
        method: 'POST',
        body: JSON.stringify({ employeeId, status, date: selectedDate }),
      });
      fetchAttendance('ADMIN', selectedDate);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Attendance Management</h1>
        {user?.role === 'ADMIN' && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          />
        )}
      </div>

      {/* Employee Mark Today's Attendance */}
      {user?.role === 'EMPLOYEE' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="font-semibold text-slate-800">Mark Today&apos;s Attendance</h2>
          {msg && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">{msg}</p>}
          <div className="flex flex-wrap gap-3">
            <button onClick={() => markMyAttendance('PRESENT')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm">
              Mark Present
            </button>
            <button onClick={() => markMyAttendance('HALF_DAY')} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm">
              Mark Half-Day
            </button>
            <button onClick={() => markMyAttendance('ABSENT')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm">
              Mark Absent
            </button>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            {user?.role === 'ADMIN' ? (
              <tr>
                <th className="p-3">Code</th>
                <th className="p-3">Name</th>
                <th className="p-3">Department</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Quick Update</th>
              </tr>
            ) : (
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Notes</th>
              </tr>
            )}
          </thead>
          <tbody className="divide-y">
            {records.map((rec, idx) =>
              user?.role === 'ADMIN' ? (
                <tr key={rec.employeeId || idx} className="hover:bg-slate-50">
                  <td className="p-3 font-medium">{rec.empCode}</td>
                  <td className="p-3">{rec.fullName}</td>
                  <td className="p-3">{rec.department}</td>
                  <td className="p-3">
                    <StatusBadge status={rec.status} />
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => adminMarkAttendance(rec.employeeId, 'PRESENT')} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Present
                    </button>
                    <button onClick={() => adminMarkAttendance(rec.employeeId, 'ABSENT')} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                      Absent
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={rec.id || idx} className="hover:bg-slate-50">
                  <td className="p-3">{new Date(rec.date).toLocaleDateString('en-IN')}</td>
                  <td className="p-3"><StatusBadge status={rec.status} /></td>
                  <td className="p-3 text-slate-500">{rec.notes || '-'}</td>
                </tr>
              )
            )}
            {records.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">No attendance records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    PRESENT: 'bg-green-100 text-green-700',
    HALF_DAY: 'bg-amber-100 text-amber-700',
    ABSENT: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[status] || 'bg-slate-100'}`}>
      {status}
    </span>
  );
}