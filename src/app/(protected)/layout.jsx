'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import HrChatbot from '@/components/HrChatbot';

export default function ProtectedLayout({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (!token || !savedUser) {
      router.replace('/login');
      return;
    }
    setUser(JSON.parse(savedUser));
  }, [router]);

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Checking auth...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <Sidebar user={user} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</main>
      {/* <HrChatbot /> */}
    </div>
  );
}