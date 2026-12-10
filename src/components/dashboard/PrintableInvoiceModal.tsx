import { X, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { Booking, PaymentRecord } from '../../types/index.ts';

interface PrintableInvoiceModalProps {
  booking: Booking | null;
  payments?: PaymentRecord[];
  onClose: () => void;
}

export function PrintableInvoiceModal({
  booking,
  payments = [],
  onClose,
}: PrintableInvoiceModalProps) {
  const { settings, categories } = useApp();

  if (!booking) return null;

  const catName =
    categories.find((c) => c.id === booking.categoryId)?.name || booking.categoryId;
  const bookingPayments = payments.filter((p) => p.bookingId === booking.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0F3D3E] text-white px-6 py-4 flex items-center justify-between no-print">
          <h2 id="invoice-modal-title" className="font-serif font-semibold text-lg">
            Official Folio & Tax Invoice
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C59B27] text-white text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 text-sm text-[#0F3D3E]">
          {/* Letterhead */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h3 className="text-2xl font-serif font-bold text-[#0F3D3E]">
                {settings.hotelName}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{settings.address}</p>
              <p className="text-xs text-slate-500">
                Reception: {settings.receptionPhone} · {settings.email}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Booking Reference</p>
              <p className="font-mono font-bold text-base">{booking.reference}</p>
              <p className="text-xs text-slate-500 mt-1">
                Issued: {new Date().toISOString().slice(0, 10)}
              </p>
            </div>
          </div>

          {/* Guest & Stay Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-[#FAF8F5] p-4 rounded-xl">
            <div>
              <span className="text-slate-500 block">Guest Name</span>
              <span className="font-semibold text-[#0F3D3E]">{booking.guestName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Room & Category</span>
              <span className="font-semibold text-[#0F3D3E]">
                Room {booking.roomNumber} · {catName}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Check-In / Out</span>
              <span className="font-mono font-semibold tabular-nums">
                {booking.checkInDate} → {booking.checkOutDate}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Payment Status</span>
              <span className="font-bold uppercase text-[#C59B27]">
                {booking.paymentStatus}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 font-semibold">Description</th>
                  <th className="py-2 font-semibold text-right">Qty</th>
                  <th className="py-2 font-semibold text-right">Unit Price</th>
                  <th className="py-2 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5">
                    {catName} (Room {booking.roomNumber})
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {booking.nights} nt
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {formatBirr(booking.roomRateETB)}
                  </td>
                  <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
                    {formatBirr(booking.roomSubtotalETB)}
                  </td>
                </tr>

                {booking.additionalCharges.map((chg) => (
                  <tr key={chg.id}>
                    <td className="py-2.5">
                      {chg.description}{' '}
                      <span className="text-xs text-slate-400">({chg.category})</span>
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">{chg.quantity}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {formatBirr(chg.unitPriceETB)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
                      {formatBirr(chg.totalETB)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-slate-200 pt-4 space-y-1.5 text-xs sm:text-sm max-w-xs ml-auto">
            {booking.discountETB > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount Applied</span>
                <span className="font-mono tabular-nums">-{formatBirr(booking.discountETB)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Service Charge ({settings.serviceChargePercent}%)</span>
              <span className="font-mono tabular-nums">{formatBirr(booking.serviceChargeETB)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>VAT ({settings.vatRatePercent}%)</span>
              <span className="font-mono tabular-nums">{formatBirr(booking.taxETB)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#0F3D3E] text-base pt-2 border-t border-slate-200">
              <span>Total Charges</span>
              <span className="font-mono tabular-nums">{formatBirr(booking.totalAmountETB)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">{formatBirr(booking.paidAmountETB)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#0F3D3E]">
              <span>Balance Due</span>
              <span className="font-mono tabular-nums">{formatBirr(booking.balanceDueETB)}</span>
            </div>
          </div>

          {/* Payment History */}
          {bookingPayments.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Recorded Payment Receipts
              </p>
              <div className="space-y-1 text-xs">
                {bookingPayments.map((p) => (
                  <div key={p.id} className="flex justify-between text-slate-600">
                    <span>
                      {p.receiptNumber} · {p.method}
                      {p.transactionRef ? ` (${p.transactionRef})` : ''} · Processed by{' '}
                      {p.processedByName}
                    </span>
                    <span className="font-mono font-semibold text-[#0F3D3E] tabular-nums">
                      {formatBirr(p.amountETB)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-400 text-center pt-4 border-t border-slate-100">
            Thank you for choosing Sumeya Hotel, Harar · {settings.smokeFreePolicy}
          </p>
        </div>
      </div>
    </div>
  );
}
