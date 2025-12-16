import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { db } from '../services/mockDb';
import { Car } from 'lucide-react';
import { UserRole, User } from '../types';

export const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form State
  const [email, setEmail] = useState('client@demo.com');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  
  const [error, setError] = useState('');
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const toggleMode = (mode: boolean) => {
    setIsLogin(mode);
    setError('');
    // Reset fields for cleaner UX
    if (mode) {
        setEmail('client@demo.com');
        setPassword('password');
    } else {
        setEmail('');
        setPassword('');
        setName('');
        setLicenseNumber('');
        setRole(UserRole.CLIENT);
    }
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
        if (isLogin) {
            const users = db.getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                login(user);
                navigate(`/${user.role.toLowerCase()}`);
            } else {
                setError('Invalid credentials.');
            }
        } else {
            // Registration Validation
            if (!name || !email || !password) {
                setError('Name, Email, and Password are required.');
                return;
            }

            if (role === UserRole.CLIENT && !licenseNumber) {
                 setError('License Number is required for Clients.');
                 return;
            }

            const newUser: User = {
                id: `u-${Date.now()}`,
                name,
                email,
                password,
                role: role,
                licenseNumber: role === UserRole.CLIENT ? licenseNumber : undefined
            };

            db.registerUser(newUser);
            login(newUser);
            navigate(`/${role.toLowerCase()}`);
        }
    } catch (err: any) {
        setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-slate-900 p-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sky-500 mb-4 text-white">
                <Car size={24} />
            </div>
            <h1 className="text-2xl font-bold text-white">Prestige Drive</h1>
            <p className="text-slate-400">Rental Management System</p>
        </div>
        
        <div className="p-8">
            {/* Toggle Switch */}
            <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
                <button 
                    onClick={() => toggleMode(true)}
                    className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Sign In
                </button>
                <button 
                    onClick={() => toggleMode(false)}
                    className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${!isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Sign Up
                </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
            {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2"><span>⚠️</span> {error}</div>}
            
            {!isLogin && (
                <>
                    <div className="grid grid-cols-1 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Account Type</label>
                            <select 
                                value={role} 
                                onChange={(e) => setRole(e.target.value as UserRole)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none bg-white"
                            >
                                <option value={UserRole.CLIENT}>Client (Renter)</option>
                                <option value={UserRole.STAFF}>Staff Member</option>
                                <option value={UserRole.ADMIN}>Administrator</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                                placeholder="Jane Doe"
                            />
                        </div>

                        {role === UserRole.CLIENT && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">License Number</label>
                                <input 
                                    type="text" 
                                    value={licenseNumber}
                                    onChange={e => setLicenseNumber(e.target.value)}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                                    placeholder="DL-XXXXXX"
                                />
                            </div>
                        )}
                    </div>
                </>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                required
                />
            </div>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                required
                />
            </div>

            <button type="submit" className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md shadow-sky-200">
                {isLogin ? 'Access Dashboard' : 'Create Account'}
            </button>
            </form>

            {isLogin && (
                <div className="mt-8 pt-6 border-t border-slate-100">
                    <p className="text-xs text-slate-400 text-center mb-3 uppercase tracking-wider font-semibold">Quick Demo Access</p>
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => { setEmail('client@demo.com'); setPassword('password'); }} className="px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs rounded border border-slate-200 transition-colors">Client</button>
                        <button onClick={() => { setEmail('staff@demo.com'); setPassword('password'); }} className="px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs rounded border border-slate-200 transition-colors">Staff</button>
                        <button onClick={() => { setEmail('admin@demo.com'); setPassword('password'); }} className="px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs rounded border border-slate-200 transition-colors">Admin</button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};