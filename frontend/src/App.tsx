import { useState } from 'react';
import { Aurora } from './components/layout/Aurora';
import { Navbar, type AppPage } from './components/layout/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyBookingsPage } from './pages/MyBookingsPage';

function AppShell() {
  const { user, token, logout } = useAuth();
  const [activePage, setActivePage] = useState<AppPage>('dashboard');

  if (!token || !user) {
    return (
      <>
        <Aurora />
        <AuthPage />
      </>
    );
  }

  const currentPage = activePage === 'admin' && user.role !== 'admin' ? 'dashboard' : activePage;

  return (
    <div className="min-h-screen text-slate-100">
      <Aurora />
      <Navbar
        user={user}
        activePage={currentPage}
        onNavigate={setActivePage}
        onLogout={logout}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {currentPage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
        {currentPage === 'bookings' && <MyBookingsPage />}
        {currentPage === 'admin' && user.role === 'admin' && <AdminPage />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
