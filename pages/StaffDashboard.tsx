import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Booking, BookingStatus, User, Car, Invoice } from '../types';
import { Check, X, FileText } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';

export const StaffDashboard = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  
  // Invoice Viewing State
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<{invoice: Invoice, booking: Booking, car: Car, client: User} | null>(null);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    setBookings(db.getBookings());
    setUsers(db.getUsers());
    setCars(db.getCars());
  };

  const processBooking = (id: string, status: BookingStatus) => {
    const remark = prompt("Add a remark (optional):");
    db.updateBookingStatus(id, status, remark || undefined);
    refresh();
  };

  const getClientName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';
  const getCarName = (id: string) => {
    const car = cars.find(c => c.id === id);
    return car ? `${car.make} ${car.model}` : 'Unknown Car';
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
          alert("Invoice data incomplete or not generated yet.");
      }
  };

  const pendingBookings = bookings.filter(b => b.status === BookingStatus.PENDING);
  const activeBookings = bookings.filter(b => b.status === BookingStatus.APPROVED);

  return (
    <div className="space-y-8">
       {/* Stats */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h4 className="text-sm font-semibold text-slate-500 uppercase">Pending Requests</h4>
             <p className="text-3xl font-bold text-amber-500 mt-2">{pendingBookings.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h4 className="text-sm font-semibold text-slate-500 uppercase">Active Rentals</h4>
             <p className="text-3xl font-bold text-green-500 mt-2">{activeBookings.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h4 className="text-sm font-semibold text-slate-500 uppercase">Total Revenue (Est)</h4>
             <p className="text-3xl font-bold text-slate-800 mt-2">
                 ${bookings.filter(b => b.status !== BookingStatus.CANCELLED).reduce((acc, curr) => acc + curr.totalCost, 0)}
             </p>
          </div>
       </div>

       {/* Approval Queue */}
       <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
             <h3 className="font-bold text-lg text-slate-800">Booking Requests</h3>
          </div>
          <table className="w-full text-left text-sm">
             <thead className="bg-slate-50 font-semibold text-slate-700">
                <tr>
                   <th className="p-4">Client</th>
                   <th className="p-4">Car</th>
                   <th className="p-4">Dates</th>
                   <th className="p-4">Cost</th>
                   <th className="p-4">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
                {pendingBookings.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-slate-400">No pending requests.</td></tr>
                ) : pendingBookings.map(b => (
                   <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-4 font-medium">{getClientName(b.userId)}</td>
                      <td className="p-4">{getCarName(b.carId)}</td>
                      <td className="p-4">{b.startDate} - {b.endDate}</td>
                      <td className="p-4 font-mono">${b.totalCost}</td>
                      <td className="p-4 flex gap-2">
                         <button 
                           onClick={() => processBooking(b.id, BookingStatus.APPROVED)}
                           className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded hover:bg-green-200 transition-colors font-medium text-xs"
                         >
                            <Check size={14} /> Approve
                         </button>
                         <button 
                           onClick={() => processBooking(b.id, BookingStatus.REJECTED)}
                           className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1.5 rounded hover:bg-red-200 transition-colors font-medium text-xs"
                         >
                            <X size={14} /> Reject
                         </button>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
       </section>

       {/* Recent Activity / Active Bookings */}
       <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100">
             <h3 className="font-bold text-lg text-slate-800">Active Bookings Management</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 font-semibold text-slate-700">
                    <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Client</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Invoice</th>
                    <th className="p-4">Return</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {bookings.filter(b => [BookingStatus.APPROVED, BookingStatus.COMPLETED].includes(b.status)).map(b => (
                    <tr key={b.id} className="hover:bg-slate-50">
                        <td className="p-4 font-mono text-xs text-slate-500">{b.id}</td>
                        <td className="p-4">{getClientName(b.userId)}</td>
                        <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${b.status === BookingStatus.APPROVED ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                {b.status}
                            </span>
                        </td>
                        <td className="p-4">
                             <button 
                                onClick={() => handleViewInvoice(b.id)}
                                className="text-sky-600 hover:text-sky-800 hover:underline flex items-center gap-1 font-medium"
                             >
                                 <FileText size={14} /> View Invoice
                             </button>
                        </td>
                        <td className="p-4">
                            {b.status === BookingStatus.APPROVED && (
                                <button 
                                    onClick={() => processBooking(b.id, BookingStatus.COMPLETED)}
                                    className="bg-slate-800 text-white px-3 py-1.5 rounded text-xs hover:bg-slate-700"
                                >
                                    Process Return
                                </button>
                            )}
                        </td>
                    </tr>
                    ))}
                </tbody>
            </table>
          </div>
       </section>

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