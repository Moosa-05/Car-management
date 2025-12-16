import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { Invoice, Booking, Car, User } from '../types';

interface InvoiceModalProps {
  invoice: Invoice;
  booking: Booking;
  car: Car;
  client: User;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ invoice, booking, car, client, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 print:bg-white print:p-0">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] print:shadow-none print:max-w-none print:h-auto print:max-h-none">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex justify-between items-start print:bg-white print:text-black print:border-b print:border-black">
            <div>
                <h2 className="text-2xl font-bold tracking-wider">INVOICE</h2>
                <p className="text-slate-400 text-sm print:text-slate-600">#{invoice.id.toUpperCase()}</p>
                <p className="text-slate-400 text-xs mt-1 print:text-slate-600">{new Date(invoice.generatedAt).toLocaleDateString()}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors print:hidden">
                <X size={24} />
            </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-1">
            <div className="flex justify-between mb-8">
                <div>
                    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider mb-2">Billed To</h3>
                    <p className="font-medium text-lg">{client.name}</p>
                    <p className="text-slate-600">{client.email}</p>
                    <p className="text-slate-600 text-sm mt-1">License: {client.licenseNumber || 'N/A'}</p>
                </div>
                <div className="text-right">
                    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider mb-2">Prestige Drive</h3>
                    <p className="text-slate-600">123 Luxury Lane</p>
                    <p className="text-slate-600">Beverly Hills, CA 90210</p>
                    <p className="text-slate-600">support@prestigedrive.com</p>
                </div>
            </div>

            <div className="mb-8 p-4 bg-slate-50 rounded-lg border border-slate-100 print:bg-white print:border-slate-300">
                <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2 mb-4">Rental Agreement</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="text-slate-500 block text-xs uppercase">Vehicle</span>
                        <span className="font-medium text-base">{car.make} {car.model}</span>
                        <span className="text-slate-400 text-xs block">{car.year} • {car.type}</span>
                    </div>
                    <div>
                        <span className="text-slate-500 block text-xs uppercase">Duration</span>
                        <span className="font-medium text-base">{booking.startDate} <span className="text-slate-400">to</span> {booking.endDate}</span>
                    </div>
                </div>
            </div>

            <table className="w-full text-sm mb-8">
                <thead className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                    <tr>
                        <th className="py-3 text-left pl-4">Description</th>
                        <th className="py-3 text-right pr-4">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    <tr>
                        <td className="py-3 pl-4">
                            <span className="block font-medium text-slate-800">Vehicle Rental Charge</span>
                            <span className="text-xs text-slate-500">Base rate ${car.pricePerDay}/day</span>
                        </td>
                        <td className="py-3 text-right pr-4 font-mono">${booking.totalCost.toFixed(2)}</td>
                    </tr>
                    {invoice.lateFees > 0 && (
                        <tr>
                            <td className="py-3 pl-4 text-amber-700 font-medium">Late Return Fees</td>
                            <td className="py-3 text-right pr-4 text-amber-700 font-mono">${invoice.lateFees.toFixed(2)}</td>
                        </tr>
                    )}
                    {invoice.damageCharges > 0 && (
                        <tr>
                            <td className="py-3 pl-4 text-red-700 font-medium">Damage Assessment / Repair</td>
                            <td className="py-3 text-right pr-4 text-red-700 font-mono">${invoice.damageCharges.toFixed(2)}</td>
                        </tr>
                    )}
                </tbody>
                <tfoot className="border-t border-slate-200 font-bold text-lg">
                    <tr>
                        <td className="py-6 pl-4 text-right text-slate-600">Total Due</td>
                        <td className="py-6 text-right pr-4 text-slate-900 font-mono">${invoice.amount.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>

             <div className="flex justify-between items-center pt-6 border-t border-slate-100 print:hidden">
                <div className="text-xs text-slate-400">
                    <p>Status: <span className={invoice.isPaid ? "text-green-600 font-bold" : "text-amber-600 font-bold"}>{invoice.isPaid ? "PAID" : "PAYMENT PENDING"}</span></p>
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                        <Printer size={16} /> Print
                    </button>
                    {!invoice.isPaid && (
                        <button 
                            className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors shadow-lg shadow-sky-200"
                            onClick={() => alert("Payment Gateway Integration would happen here.")}
                        >
                            Pay Now
                        </button>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};