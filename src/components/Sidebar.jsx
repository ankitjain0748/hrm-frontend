'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Sidebar({ user }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', roles: ['ADMIN', 'EMPLOYEE'] },
    { label: 'Employees', href: '/employees', roles: ['ADMIN'] },
    { label: 'Attendance', href: '/attendance', roles: ['ADMIN', 'EMPLOYEE'] },
    { label: 'Leaves', href: '/leaves', roles: ['ADMIN', 'EMPLOYEE'] },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center">
        <span className="font-bold text-lg">Mini HRMS</span>
        <button onClick={() => setOpen(!open)} className="bg-slate-800 px-3 py-1 rounded text-sm">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          open ? 'block' : 'hidden'
        } md:flex md:flex-col w-full md:w-64 bg-slate-900 text-white min-h-fit md:min-h-screen p-5 justify-between`}
      >
        <div>
          <h2 className="hidden md:block text-xl font-bold mb-6 tracking-wide">Mini HRMS</h2>

          <div className="mb-6 p-3 bg-slate-800 rounded-lg">
            <p className="text-sm font-semibold truncate">{user?.fullName || 'User'}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-600">
              {user?.role}
            </span>
          </div>

          <nav className="space-y-1.5">
            {navItems
              .filter((item) => item.roles.includes(user?.role))
              .map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="mt-6 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition"
        >
          Logout
        </button>
      </aside>
    </>
  );
}