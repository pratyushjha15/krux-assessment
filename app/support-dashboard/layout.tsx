// app/support-dashboard/layout.tsx
'use client'; // <-- IMPORTANT! This file needs hooks, so it must be a Client Component

import React, { useEffect } from 'react';
import { useGlobalState } from '@/context/GlobalStateProvider'; // Your global "brain"
import { useRouter } from 'next/navigation'; // Next.js 14 router
import { LogOut } from 'lucide-react'; // Icon for logout button

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // --- 1. Setup Hooks ---
  const { state, dispatch, isLoading } = useGlobalState(); // <-- ADD isLoading
  const router = useRouter();

  // --- 2. The Security Check ---
  // This 'useEffect' runs when the component loads
  // and whenever the authentication state changes.
  useEffect(() => {
    // *** ADD THIS CHECK: ***
    // Wait until the initial load from localStorage is done
    if (isLoading) {
      return; // Do nothing yet
    }

    if (!state.auth.isAuthenticated || state.auth.role !== 'agent') {
      router.replace('/login');
    }
  }, [state.auth, router, isLoading]); // <-- ADD isLoading to the dependency array

  // --- 3. Handle Logout ---
  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    // router.replace('/login') is handled automatically by the useEffect above
  };

  // --- 4. Loading State ---
  // While the check is running, or if the user is not authenticated,
  // we can show a loading message instead of the dashboard.
  // This prevents a "flash" of the dashboard content before the redirect.
  // --- 4. Loading State ---
  // *** MODIFY THIS 'if' STATEMENT: ***
  if (isLoading || !state.auth.isAuthenticated || state.auth.role !== 'agent') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  // --- 5. JSX (The Visual Layout) ---
  // If the user IS authenticated, show the dashboard.
  return (
    <div className="flex h-screen w-screen flex-col">
      {/* A simple navbar for the dashboard */}
      <header className="flex items-center justify-between p-4 bg-gray-800 text-white shadow-md">
        <h1 className="text-xl font-bold">KRUX Support Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm">
            Welcome, <strong className="font-medium">{state.auth.username}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-red-500 hover:bg-red-600 rounded"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>
      
      {/* The 'children' here is the 'page.tsx' for the dashboard */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}