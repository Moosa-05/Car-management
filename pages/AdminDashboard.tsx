import React, { useState, useEffect, useContext } from 'react';
import { db } from '../services/mockDb';
import { Booking, BookingStatus, Car, User, Invoice, CarType, UserRole } from '../types';
import { generateBookingSummary } from '../services/geminiService';
import { Trash2, Plus, AlertOctagon, BrainCircuit, FileText, X, AlertTriangle, ToggleLeft, ToggleRight, Users, Shield, User as UserIcon } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';
import { AuthContext } from '../App';

export const AdminDashboard = () => {
  const { user: currentUser } = useContext(AuthContext);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [aiSummary, setAiSummary] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Invoice State
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<{invoice: Invoice, booking: Booking, car: Car, client: User} | null>(null);
  
  // Cancel Confirmation State
  const [cancelId, setCancelId] = useState<string | null>(null);

  // Add Car State
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
      make: '', 
      model: '', 
      year: new Date().getFullYear(), 
      type: CarType.SEDAN, 
      pricePerDay: 100, 
      imageUrl: '', 
      description: ''
  });

  useEffect(() => {
    // Initial load
    refreshData();

    // Generate AI Summary only once on mount if we have bookings
    const currentBookings = db.getBookings();
    if (currentBookings.length > 0) {
        const fetchAi = async () => {
            setLoadingAi(true);
            const summary = await generateBookingSummary(currentBookings);
            setAiSummary(summary);
            setLoadingAi(false);
        };
        fetchAi();
    }
  }, []);

  const refreshData = () => {
      setBookings(db.getBookings());
      setCars(db.getCars());
      setUsers(db.getUsers());
  };

  const handleDeleteCar = (id: string) => {
      try {
          db.deleteCar(id);
          refreshData();
      } catch (e: any) {
          alert(e.message);
      }
  };

  const handleToggleAvailability = (id: string) => {
      db.toggleCarAvailability(id);
      refreshData();
  };

  const handleDeleteUser = (id: string) => {
      if (id === currentUser?.id) {
          alert("You cannot delete your own account.");
          return;
      }
      if (confirm("Are you sure you want to delete this user? This cannot be undone.")) {
          db.deleteUser(id);
          refreshData();
      }
  };

  const handleAddCar = (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const newCar: Car = {
              id: `c-${Date.now()}`,
              make: formData.make,
              model: formData.model,
              year: formData.year,
              type: formData.type,
              pricePerDay: formData.pricePerDay,
              imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800',
              description: formData.description,
              isAvailable: true
          };
          db.addCar(newCar);
          refreshData();
          setShowAddModal(false);
          setFormData({
            make: '', 
            model: '', 
            year: new Date().getFullYear(), 
            type: CarType.SEDAN, 
            pricePerDay: 100, 
            imageUrl: '', 
            description: ''
          });
      } catch (e: any) {
          alert("Error adding car: " + e.message);
      }
  };

  const initiateCancel = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setCancelId(id);
  };

  const confirmCancel = () => {
      if (!cancelId) return;
      
      try {
          // 1. Update DB
          db.updateBookingStatus(cancelId, BookingStatus.CANCELLED, "Admin Force Cancel");
          
          // 2. Update Local State immediately (No reload needed)
          setBookings(prevBookings => prevBookings.map(b => {
              if (b.id === cancelId) {
                  return { ...b, status: BookingStatus.CANCELLED, remarks: [...(b.remarks || []), "Admin Force Cancel"] };
              }
              return b;
          }));

          setCancelId(null);
      } catch (err: any) {
          alert("Failed to cancel: " + err.message);
      }
  };

  const handleViewInvoice = (bookingId: string) => {
      const booking = bookings.find(b => b.id === bookingId);
      if (!booking) return;

      const invoice = db.getInvoices().find(i => i.bookingId === booking.id);
      const car = cars.find(c => c.id === booking.carId);
      const client = users.find(u => u.id === booking.userId);

      if (invoice && car && client) {
          setSelectedInvoiceData({ invoice, booking, car, client });
      } else {
          alert("Invoice not generated (Booking not approved) or data missing.");
      }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
        case BookingStatus.APPROVED: return "bg-green-100 text-green-700 border border-green-200";
        case BookingStatus.PENDING: return "bg-amber-100 text-amber-700 border border-amber-200";
        case BookingStatus.REJECTED: return "bg-red-100 text-red-700 border border-red-200";
        case BookingStatus.CANCELLED: return "bg-slate-200 text-slate-500 border border-slate-300 line-through decoration-slate-400";
        case BookingStatus.COMPLETED: return "bg-blue-100 text-blue-700 border border-blue-200";
        default: return "bg-slate-100 text-slate-600";
    }
  };

  const getRoleBadge = (role: UserRole) => {
      switch(role) {
          case UserRole.ADMIN: return "bg-purple-100 text-purple-700 border-purple-200";
          case UserRole.STAFF: return "bg-blue-100 text-blue-700 border-blue-200";
          default: return "bg-slate-100 text-slate-700 border-slate-200";
      }
  };

  return (
    <div className="space-y-8">
        {/* AI Insight Header */}
        <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <BrainCircuit size={120} />
            </div>
            <h2 className="text-white text-xl font-bold mb-2 flex items-center gap-2">
                <BrainCircuit size={20} className="text-sky-400" /> 
                System Intelligence
            </h2>
            <p className="max-w-3xl leading-relaxed">
                {loadingAi ? "Analyzing rental patterns..." : aiSummary || "System ready. Analyzing booking trends..."}
            </p>
        </div>

        {/* Fleet Management */}
        <section>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-800">Fleet Control</h3>
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-sky-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-sky-700 shadow-md shadow-sky-200 transition-colors"
                >
                    <Plus size={16} /> Add New Vehicle
                </button>
            </div>
            <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-700 font-semibold">
                        <tr>
                            <th className="p-4">Vehicle</th>
                            <th className="p-4">Rate/Day</th>
                            <th className="p-4">Type</th>
                            <th className="p-4 text-center">Availability</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {cars.map(c => (
                            <tr key={c.id}>
                                <td className="p-4 font-medium">{c.make} {c.model}</td>
                                <td className="p-4">${c.pricePerDay}</td>
                                <td className="p-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{c.type}</span></td>
                                <td className="p-4 text-center">
                                    <button 
                                        onClick={() => handleToggleAvailability(c.id)}
                                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold transition-all ${c.isAvailable ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}
                                    >
                                        {c.isAvailable ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                        {c.isAvailable ? 'Active' : 'Disabled'}
                                    </button>
                                </td>
                                <td className="p-4 text-right">
                                    <button 
                                        onClick={() => handleDeleteCar(c.id)}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                                        title="Delete Car"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

        {/* User Management */}
        <section>
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Users size={20} className="text-slate-500" /> User Management
                 </h3>
            </div>
            <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-700 font-semibold">
                        <tr>
                            <th className="p-4">User</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">License</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map(u => (
                            <tr key={u.id}>
                                <td className="p-4 font-medium flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                        <UserIcon size={14} />
                                    </div>
                                    {u.name}
                                    {u.id === currentUser?.id && <span className="text-xs text-sky-600 bg-sky-50 px-2 py-0.5 rounded">(You)</span>}
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded border text-xs font-bold ${getRoleBadge(u.role)}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="p-4 text-slate-500">{u.email}</td>
                                <td className="p-4 font-mono text-xs">{u.licenseNumber || '-'}</td>
                                <td className="p-4 text-right">
                                    {u.id !== currentUser?.id ? (
                                        <button 
                                            onClick={() => handleDeleteUser(u.id)}
                                            className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                                            title="Delete User"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    ) : (
                                        <span className="text-slate-300 text-xs italic pr-2">Restricted</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>

        {/* All Bookings (Audit Log) */}
        <section>
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-bold text-slate-800">Master Booking Ledger</h3>
                 <button onClick={refreshData} className="text-sky-600 text-sm font-medium hover:underline">Refresh List</button>
            </div>
            <div className="bg-white rounded-xl shadow border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-100 text-slate-700 font-semibold">
                        <tr>
                            <th className="p-4">ID</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Dates</th>
                            <th className="p-4">Invoice</th>
                            <th className="p-4">Remarks</th>
                            <th className="p-4">Admin Override</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {bookings.map(b => (
                            <tr key={b.id} className={b.status === BookingStatus.CANCELLED ? 'bg-slate-50' : ''}>
                                <td className="p-4 font-mono text-xs text-slate-500">{b.id}</td>
                                <td className="p-4">
                                    <span className={`font-bold text-xs px-2 py-1 rounded ${getStatusBadge(b.status)}`}>
                                        {b.status}
                                    </span>
                                </td>
                                <td className="p-4">{b.startDate} / {b.endDate}</td>
                                <td className="p-4">
                                    {b.status === BookingStatus.APPROVED || b.status === BookingStatus.COMPLETED ? (
                                        <button 
                                            onClick={() => handleViewInvoice(b.id)}
                                            className="text-sky-600 hover:underline flex items-center gap-1 font-semibold text-xs"
                                        >
                                            <FileText size={12} /> View
                                        </button>
                                    ) : (
                                        <span className="text-slate-300 text-xs">N/A</span>
                                    )}
                                </td>
                                <td className="p-4 max-w-xs truncate text-slate-500" title={b.remarks?.join(', ')}>
                                    {b.remarks?.length ? b.remarks[b.remarks.length - 1] : '-'}
                                </td>
                                <td className="p-4">
                                    {(b.status !== BookingStatus.CANCELLED && b.status !== BookingStatus.REJECTED && b.status !== BookingStatus.COMPLETED) && (
                                        <button 
                                            type="button"
                                            onClick={(e) => initiateCancel(e, b.id)}
                                            className="text-white bg-red-600 hover:bg-red-700 active:bg-red-800 px-3 py-1.5 rounded flex items-center gap-1 text-xs font-bold transition-all shadow-sm hover:shadow"
                                        >
                                            <AlertOctagon size={12} /> Force Cancel
                                        </button>
                                    )}
                                    {b.status === BookingStatus.CANCELLED && (
                                        <span className="text-xs text-slate-400 italic">Cancelled</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {bookings.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-slate-500">No bookings found in system.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>

        {/* Cancellation Confirmation Modal */}
        {cancelId && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="bg-red-50 p-6 text-center border-b border-red-100">
                        <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                            <AlertTriangle className="text-red-600" size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-red-900 mb-2">Confirm Cancellation</h3>
                        <p className="text-red-700 text-sm">
                            Are you sure you want to force cancel Booking <span className="font-mono font-bold">{cancelId}</span>? 
                            This action overrides all previous approvals.
                        </p>
                    </div>
                    <div className="p-4 bg-white flex gap-3">
                        <button 
                            onClick={() => setCancelId(null)}
                            className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
                        >
                            No, Go Back
                        </button>
                        <button 
                            onClick={confirmCancel}
                            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-lg shadow-red-200 transition-colors"
                        >
                            Yes, Cancel It
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Add Car Modal */}
        {showAddModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
                        <h3 className="font-bold flex items-center gap-2"><Plus size={18} /> Add New Vehicle</h3>
                        <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white transition-colors">
                            <X size={20}/>
                        </button>
                    </div>
                    <form onSubmit={handleAddCar} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Make</label>
                                <input required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" 
                                    value={formData.make} onChange={e => setFormData({...formData, make: e.target.value})} placeholder="e.g. BMW" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Model</label>
                                <input required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" 
                                    value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} placeholder="e.g. X5" />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year</label>
                                <input required type="number" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" 
                                    value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                                <select className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none bg-white" 
                                    value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as CarType})}>
                                    {Object.values(CarType).map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price/Day</label>
                                <input required type="number" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" 
                                    value={formData.pricePerDay} onChange={e => setFormData({...formData, pricePerDay: parseInt(e.target.value)})} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Image URL</label>
                            <input className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" 
                                value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://..." />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                            <textarea required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-sky-500 outline-none" rows={3} 
                                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Vehicle features and details..." />
                        </div>
                        <div className="pt-2">
                            <button type="submit" className="w-full bg-sky-600 text-white font-bold py-3 rounded-lg hover:bg-sky-700 transition-all shadow-lg shadow-sky-200">Add Vehicle to Fleet</button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Invoice Modal */}
        {selectedInvoiceData && (
           <InvoiceModal 
               invoice={selectedInvoiceData.invoice}
               booking={selectedInvoiceData.booking}
               car={selectedInvoiceData.car}
               client={selectedInvoiceData.client}
               onClose={() => setSelectedInvoiceData(null)}
           />
        )}
    </div>
  );
};