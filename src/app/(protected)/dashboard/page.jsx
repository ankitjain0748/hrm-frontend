'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(saved);
    apiRequest('/dashboard/stats')
      .then((data) => setStats(data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="text-red-600 bg-red-50 p-4 rounded-lg">Error: {error}</p>;
  }

  if (!stats) {
    return <p className="text-slate-600 p-4">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Welcome, {user?.fullName || 'User'}</h1>
        <p className="text-sm text-slate-500">
          Role: {user?.role} | {user?.department}
        </p>
      </div>

      {user?.role === 'ADMIN' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Employees" value={stats.totalEmployees} color="border-blue-200 bg-blue-50 text-blue-800" />
          <StatCard title="Present Today" value={stats.presentToday} color="border-green-200 bg-green-50 text-green-800" />
          <StatCard title="Absent / Half-Day" value={stats.absentToday} color="border-red-200 bg-red-50 text-red-800" />
          <StatCard title="Pending Leaves" value={stats.pendingLeaves} color="border-amber-200 bg-amber-50 text-amber-800" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Today's Attendance" value={stats.todayStatus} color="border-blue-200 bg-blue-50 text-blue-800" />
          <StatCard title="Total Present Days" value={stats.totalPresentDays} color="border-green-200 bg-green-50 text-green-800" />
          <StatCard title="My Pending Leaves" value={stats.pendingLeaves} color="border-amber-200 bg-amber-50 text-amber-800" />
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {user?.role === 'ADMIN' && (
            <Link href="/employees" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              Manage Employees
            </Link>
          )}
          <Link href="/attendance" className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-900">
            Attendance Tracker
          </Link>
          <Link href="/leaves" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700">
            Leave Requests
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className={`p-5 rounded-xl border shadow-sm ${color}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}