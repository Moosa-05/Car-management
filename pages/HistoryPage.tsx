import React, { useState, useEffect, useContext } from 'react';
import { db } from '../services/mockDb';
import { AuthContext } from '../App';
import { Booking, BookingStatus, Car, User, Invoice, UserRole } from '../types';
import { FileText, Calendar, Car as CarIcon, DollarSign } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';

export const HistoryPage = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Invoice State
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<{invoice: Invoice, booking: Booking, car: Car, client: User} | null>(null);

  useEffect(() => {
    refreshData();
  }, [user]);

  const refreshData = () => {
    const allBookings = db.getBookings();
    const allCars = db.getCars();
    const allUsers = db.getUsers();

    setCars(allCars);
    setUsers(allUsers);

    if (user?.role === UserRole.CLIENT) {
        // Clients only see their own history
        setBookings(allBookings.filter(b => b.userId === user.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } else {
        // Staff and Admin see all
        setBookings(allBookings.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }
  };

  const getCarName = (id: string) => {
      const car = cars.find(c => c.id === id);
      return car ? `${car.make} ${car.model}` : 'Unknown Car';
  };

  const getClientName = (id: string) => {
      const u = users.find(user => user.id === id);
      return u ? u.name : 'Unknown User';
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
          alert("Invoice unavailable for this booking.");
      }
  };

  const getStatusBadge = (status: BookingStatus) => {
      let styles = "bg-slate-100 text-slate-700";
      switch(status) {
          case BookingStatus.APPROVED: styles = "bg-green-100 text-green-700"; break;
          case BookingStatus.PENDING: styles = "bg-amber-100 text-amber-700"; break;
          case BookingStatus.REJECTED: styles = "bg-red-100 text-red-700"; break;
          case BookingStatus.CANCELLED: styles = "bg-slate-200 text-slate-500 line-through"; break;
          case BookingStatus.COMPLETED: styles = "bg-blue-100 text-blue-700"; break;
      }
      return <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${styles}`}>{status}</span>;
  };

  return (
    <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Booking Archive</h2>
            <p className="text-slate-500">Comprehensive history of all rental transactions.</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {bookings.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                    <Calendar className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>No booking history found.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="p-4">Reference ID</th>
                                {user?.role !== UserRole.CLIENT && <th className="p-4">Client</th>}
                                <th className="p-4">Vehicle</th>
                                <th className="p-4">Duration</th>
                                <th className="p-4">Total Cost</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Documents</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {bookings.map(bk => (
                                <tr key={bk.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 font-mono text-xs text-slate-500">{bk.id}</td>
                                    {user?.role !== UserRole.CLIENT && (
                                        <td className="p-4 font-medium text-slate-900">{getClientName(bk.userId)}</td>
                                    )}
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <CarIcon size={16} className="text-slate-400" />
                                            <span>{getCarName(bk.carId)}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-600">
                                        <div className="flex flex-col text-xs">
                                            <span>From: {bk.startDate}</span>
                                            <span>To: &nbsp;&nbsp;&nbsp;&nbsp;{bk.endDate}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 font-semibold">
                                        <div className="flex items-center gap-1">
                                            <DollarSign size={14} className="text-slate-400" />
                                            {bk.totalCost.toFixed(2)}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {getStatusBadge(bk.status)}
                                    </td>
                                    <td className="p-4">
                                        {(bk.status === BookingStatus.APPROVED || bk.status === BookingStatus.COMPLETED) ? (
                                            <button 
                                                onClick={() => handleViewInvoice(bk.id)}
                                                className="flex items-center gap-2 text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded transition-colors text-xs font-semibold"
                                            >
                                                <FileText size={14} />
                                                Invoice
                                            </button>
                                        ) : (
                                            <span className="text-slate-300 text-xs italic">N/A</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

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