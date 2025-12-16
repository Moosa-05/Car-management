import React, { useState, useEffect, useContext } from 'react';
import { db } from '../services/mockDb';
import { AuthContext } from '../App';
import { Car, Booking, BookingStatus, Invoice } from '../types';
import { findCarWithAI } from '../services/geminiService';
import { Sparkles, FileText, AlertTriangle } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';

export const ClientDashboard = () => {
  const { user } = useContext(AuthContext);
  const [cars, setCars] = useState<Car[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  
  // Search
  const [aiQuery, setAiQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Modal State
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [dates, setDates] = useState({ start: '', end: '' });
  const [bookingError, setBookingError] = useState('');

  // Cancel Confirmation State
  const [cancelId, setCancelId] = useState<string | null>(null);

  // Invoice State
  const [selectedInvoice, setSelectedInvoice] = useState<{invoice: Invoice, booking: Booking, car: Car} | null>(null);

  useEffect(() => {
    refreshData();
  }, [user]);

  const refreshData = () => {
    // Filter to only show available cars to the client
    setCars(db.getCars().filter(c => c.isAvailable));
    const allBookings = db.getBookings();
    setMyBookings(allBookings.filter(b => b.userId === user?.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  };

  const handleAiSearch = async () => {
    if (!aiQuery.trim()) return;
    setIsSearching(true);
    const carId = await findCarWithAI(aiQuery, cars);
    setIsSearching(false);
    
    if (carId) {
        const found = cars.find(c => c.id === carId);
        if (found) {
            setSelectedCar(found);
            return;
        }
    }
    alert("AI couldn't find a perfect match, browse our catalog below!");
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCar || !user) return;
    setBookingError('');

    const start = new Date(dates.start);
    const end = new Date(dates.end);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (diffDays <= 0) {
        setBookingError("Invalid dates");
        return;
    }

    try {
        const newBooking: Booking = {
            id: `bk-${Date.now()}`,
            userId: user.id,
            carId: selectedCar.id,
            startDate: dates.start,
            endDate: dates.end,
            status: BookingStatus.PENDING,
            totalCost: diffDays * selectedCar.pricePerDay,
            createdAt: new Date().toISOString()
        };
        db.createBooking(newBooking);
        setSelectedCar(null);
        setDates({ start: '', end: '' });
        refreshData();
        alert("Booking Request Sent! Awaiting Staff Approval.");
    } catch (err: any) {
        setBookingError(err.message);
    }
  };

  const initiateCancel = (id: string) => {
      setCancelId(id);
  };

  const confirmCancel = () => {
      if (!cancelId) return;
      try {
         db.updateBookingStatus(cancelId, BookingStatus.CANCELLED, "Cancelled by client");
         // Update local state immediately
         setMyBookings(prev => prev.map(b => 
             b.id === cancelId ? { ...b, status: BookingStatus.CANCELLED } : b
         ));
         setCancelId(null);
      } catch (e: any) {
          alert("Error cancelling booking: " + e.message);
      }
  };

  const handleViewInvoice = (booking: Booking) => {
      const invoices = db.getInvoices();
      const invoice = invoices.find(i => i.bookingId === booking.id);
      const car = cars.find(c => c.id === booking.carId);
      
      if (invoice && car && user) {
          setSelectedInvoice({ invoice, booking, car });
      } else {
          alert("Invoice generating... please wait for staff approval.");
      }
  };

  const getStatusColor = (status: BookingStatus) => {
      switch(status) {
          case BookingStatus.APPROVED: return 'text-green-600 bg-green-100';
          case BookingStatus.REJECTED: return 'text-red-600 bg-red-100';
          case BookingStatus.CANCELLED: return 'text-slate-600 bg-slate-100 decoration-slate-400 line-through';
          case BookingStatus.PENDING: return 'text-amber-600 bg-amber-100';
          default: return 'text-slate-600';
      }
  };

  return (
    <div className="space-y-8">
        {/* AI Search Section */}
        <section className="bg-gradient-to-r from-sky-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="text-yellow-300" />
                Find your perfect drive
            </h2>
            <div className="flex gap-2 max-w-2xl">
                <input 
                    type="text" 
                    placeholder="e.g., I need a cheap SUV for a weekend family trip..." 
                    className="flex-1 px-4 py-3 rounded-lg text-slate-800 focus:ring-2 focus:ring-yellow-300 outline-none"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                />
                <button 
                    onClick={handleAiSearch}
                    disabled={isSearching}
                    className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 px-6 py-3 rounded-lg font-bold transition-colors disabled:opacity-50"
                >
                    {isSearching ? 'Thinking...' : 'Ask AI'}
                </button>
            </div>
        </section>

        {/* Available Cars */}
        <section>
            <h3 className="text-xl font-bold text-slate-800 mb-4">Fleet Catalog</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {cars.map(car => (
                    <div key={car.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                        <img 
                          src={car.imageUrl} 
                          alt={car.model} 
                          className="w-full h-48 object-cover" 
                          onError={(e) => {
                            e.currentTarget.src = "https://placehold.co/800x400/e2e8f0/64748b?text=Car+Image";
                          }}
                        />
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-bold text-lg text-slate-800">{car.make} {car.model}</h4>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide">{car.type}</p>
                                </div>
                                <span className="bg-sky-50 text-sky-700 px-2 py-1 rounded text-sm font-semibold">${car.pricePerDay}/day</span>
                            </div>
                            <p className="text-sm text-slate-600 mb-4 line-clamp-2">{car.description}</p>
                            <button 
                                onClick={() => setSelectedCar(car)}
                                className="w-full bg-slate-900 text-white py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
                            >
                                Book Now
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* Booking History */}
        <section>
            <h3 className="text-xl font-bold text-slate-800 mb-4">My Bookings</h3>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                        <tr>
                            <th className="p-4">Vehicle</th>
                            <th className="p-4">Dates</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {myBookings.length === 0 ? (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-400">No booking history found.</td></tr>
                        ) : myBookings.map(bk => {
                            // Find car even if it's currently disabled, so history still shows it
                            const car = db.getCars().find(c => c.id === bk.carId);
                            // Fallback if car is deleted from DB but booking exists
                            const carName = car ? `${car.make} ${car.model}` : "Unknown Vehicle"; 
                            
                            return (
                                <tr key={bk.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                    <td className="p-4 font-medium text-slate-800">{carName}</td>
                                    <td className="p-4">{bk.startDate} <span className="text-slate-400">to</span> {bk.endDate}</td>
                                    <td className="p-4 font-bold">${bk.totalCost}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(bk.status)}`}>
                                            {bk.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2 items-center">
                                            {(bk.status === BookingStatus.PENDING || bk.status === BookingStatus.APPROVED) && (
                                                <button 
                                                    onClick={() => initiateCancel(bk.id)}
                                                    className="text-red-500 hover:text-red-700 font-medium text-xs hover:underline"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                            {bk.status === BookingStatus.APPROVED && (
                                                <button 
                                                    onClick={() => handleViewInvoice(bk)}
                                                    className="flex items-center gap-1 text-sky-600 hover:text-sky-800 text-xs font-semibold bg-sky-50 px-2 py-1 rounded"
                                                >
                                                    <FileText size={12} /> Invoice
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>

        {/* Booking Modal */}
        {selectedCar && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl max-w-lg w-full p-6">
                    <h3 className="text-xl font-bold mb-4">Book {selectedCar.make} {selectedCar.model}</h3>
                    <form onSubmit={handleBook} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Pickup Date</label>
                                <input required type="date" className="w-full border p-2 rounded" onChange={e => setDates({...dates, start: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Return Date</label>
                                <input required type="date" className="w-full border p-2 rounded" onChange={e => setDates({...dates, end: e.target.value})} />
                            </div>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg">
                            <p className="text-sm text-slate-600 flex justify-between"><span>Daily Rate:</span> <span>${selectedCar.pricePerDay}</span></p>
                            <p className="text-xs text-slate-400 mt-2">* Total calculated at confirmation.</p>
                        </div>
                        {bookingError && <p className="text-red-500 text-sm">{bookingError}</p>}
                        
                        <div className="flex gap-3 pt-4">
                            <button type="button" onClick={() => setSelectedCar(null)} className="flex-1 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                            <button type="submit" className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Confirm Request</button>
                        </div>
                    </form>
                </div>
            </div>
        )}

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
                            Are you sure you want to cancel this booking? This action cannot be undone.
                        </p>
                    </div>
                    <div className="p-4 bg-white flex gap-3">
                        <button 
                            onClick={() => setCancelId(null)}
                            className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
                        >
                            Keep It
                        </button>
                        <button 
                            onClick={confirmCancel}
                            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-lg shadow-red-200 transition-colors"
                        >
                            Yes, Cancel
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Invoice Modal */}
        {selectedInvoice && user && (
            <InvoiceModal 
                invoice={selectedInvoice.invoice}
                booking={selectedInvoice.booking}
                car={selectedInvoice.car}
                client={user}
                onClose={() => setSelectedInvoice(null)}
            />
        )}
    </div>
  );
};