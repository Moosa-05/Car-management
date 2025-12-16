import React, { useContext } from 'react';
import { AuthContext } from '../App';
import { LogOut, Car, LayoutDashboard, Settings, History } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleDashboardClick = () => {
    if (user) {
        navigate(`/${user.role.toLowerCase()}`);
    }
  };

  const handleHistoryClick = () => {
    if (user) {
        navigate(`/${user.role.toLowerCase()}/history`);
    }
  };

  const isActive = (path: string) => {
      if (path === 'dashboard') {
          // Check if exact match or root of the role path
          return location.pathname === `/${user?.role.toLowerCase()}` || location.pathname === `/${user?.role.toLowerCase()}/`;
      }
      return location.pathname.includes(path);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Car className="text-sky-400" />
            <span>Prestige Drive</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{title}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
            <div className="px-4 py-2 bg-slate-800 rounded-lg mb-6">
                <p className="text-xs text-slate-400 uppercase font-semibold">Logged in as</p>
                <p className="font-medium truncate">{user?.name}</p>
                <p className="text-xs text-sky-400">{user?.role}</p>
            </div>
            
            <button 
                onClick={handleDashboardClick}
                className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-md transition-colors ${isActive('dashboard') ? 'bg-sky-600 text-white' : 'bg-slate-800/50 text-sky-100 hover:bg-slate-800 hover:text-white'}`}
            >
               <LayoutDashboard size={18} />
               <span>Dashboard</span>
            </button>

            <button 
                onClick={handleHistoryClick}
                className={`flex items-center gap-3 px-4 py-3 w-full text-left rounded-md transition-colors ${isActive('history') ? 'bg-sky-600 text-white' : 'bg-slate-800/50 text-sky-100 hover:bg-slate-800 hover:text-white'}`}
            >
               <History size={18} />
               <span>History</span>
            </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button 
            onClick={() => { logout(); navigate('/login'); }} 
            className="flex items-center gap-3 px-4 py-2 w-full text-left text-slate-300 hover:text-white transition-colors"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white shadow-sm border-b border-slate-200 p-4 md:px-8 flex items-center justify-between">
           <h1 className="text-xl font-semibold text-slate-800">{title}</h1>
           <button onClick={() => { logout(); }} className="md:hidden text-slate-600">
              <LogOut size={20} />
           </button>
        </header>
        
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
};