import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { User, UserRole } from './types';
import { db } from './services/mockDb';
import { Login } from './pages/Login';
import { ClientDashboard } from './pages/ClientDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { HistoryPage } from './pages/HistoryPage';
import { Layout } from './components/Layout';
import { AlertCircle } from 'lucide-react';

export const AuthContext = React.createContext<{
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
}>({ user: null, login: () => {}, logout: () => {} });

const ProtectedRoute = ({ children, allowedRoles }: { children?: React.ReactNode, allowedRoles: UserRole[] }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
};

function AppContent() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (u: User) => {
    setUser(u);
    localStorage.setItem('currentUser', JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<Navigate to={user ? `/${user.role.toLowerCase()}` : "/login"} replace />} />

        {/* Client Routes */}
        <Route path="/client/*" element={
          <ProtectedRoute allowedRoles={[UserRole.CLIENT]}>
            <Layout title="Client Portal">
              <Routes>
                <Route path="/" element={<ClientDashboard />} />
                <Route path="/history" element={<HistoryPage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />

        {/* Staff Routes */}
        <Route path="/staff/*" element={
          <ProtectedRoute allowedRoles={[UserRole.STAFF, UserRole.ADMIN]}>
            <Layout title="Staff Operations">
              <Routes>
                <Route path="/" element={<StaffDashboard />} />
                <Route path="/history" element={<HistoryPage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <Layout title="Admin Console">
              <Routes>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="/history" element={<HistoryPage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/unauthorized" element={
          <div className="min-h-screen flex items-center justify-center bg-slate-100">
             <div className="text-center">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-slate-800">Access Denied</h1>
                <p className="text-slate-600 mt-2">You do not have permission to view this page.</p>
                <button onClick={logout} className="mt-6 px-4 py-2 bg-slate-800 text-white rounded">Logout</button>
             </div>
          </div>
        } />
      </Routes>
    </AuthContext.Provider>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}