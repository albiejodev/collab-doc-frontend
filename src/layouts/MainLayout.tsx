import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';

export const MainLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full flex-col bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="flex-1 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
