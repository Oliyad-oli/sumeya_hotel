import React, { useState } from 'react';
import { X, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { Booking } from '../../types/index.ts';

export function BookingLookupModal() {
  const { lookupModalOpen, setLookupModalOpen, lookupBooking, cancelBooking, settings } = useApp();
  const [reference, setReference] = useState('SMY-1003-JUG');
  const [email, setEmail] = useState('marcus.l@nordictravel.se');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('Plans changed');

  if (!lookupModalOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setConfirmingCancel(false);
    setLoading(true);
    const res = await lookupBooking(reference, email);
    setLoading(false);
    if (!res.ok || !res.booking) {
      setBooking(null);
      setError(res.error || 'Reservation not found.');
      return;
    }
    setBooking(res.booking);
  };

  const handleCancelConfirmed = async () => {
    if (!booking) return;
    setError(null);
    setLoading(true);
    const res = await cancelBooking(booking.id, cancelReason, email);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not cancel booking.');
      setConfirmingCancel(false);
      return;
    }
    setConfirmingCancel(false);
    setStatusMessage('Reservation cancelled per Sumeya Hotel policy.');
    const refreshed = await lookupBooking(reference, email);
    if (refreshed.ok && refreshed.booking) setBooking(refreshed.booking);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lookup-modal-title"
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0F3D3E] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#E2BE5B]">Reservation Self-Service</p>
            <h2 id="lookup-modal-title" className="text-xl font-serif font-semibold">
              Find or Manage Your Booking
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setLookupModalOpen(false)}
            aria-label="Close booking lookup"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleLookup} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Booking Reference
                </label>
                <input
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value.toUpperCase())}
                  placeholder="SMY-1003-JUG"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guest Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-sm font-semibold"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Retrieve Reservation'}</span>
            </button>
          </form>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {booking && (
            <div className="rounded-xl bg-[#FAF8F5] border border-slate-200 p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <p className="font-mono font-bold text-[#0F3D3E]">{booking.reference}</p>
                  <p className="text-xs text-slate-500">
                    {booking.guestName} · Room {booking.roomNumber}
                  </p>
                </div>
                <span className="text-xs font-bold uppercase text-[#0F3D3E]">
                  Status: {booking.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block">Stay Dates</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {booking.checkInDate} → {booking.checkOutDate}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Total / Paid / Balance</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatBirr(booking.totalAmountETB)} / {formatBirr(booking.balanceDueETB)} due
                  </span>
                </div>
              </div>

              {booking.status !== 'cancelled' &&
                booking.status !== 'checked_in' &&
                booking.status !== 'checked_out' && (
                  <div className="pt-2 border-t border-slate-200">
                    {!confirmingCancel ? (
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500">
                          Free cancellation up to {settings.cancellationHoursBefore}h before check-in.
                        </p>
                        <button
                          type="button"
                          onClick={() => setConfirmingCancel(true)}
                          className="px-3 py-1.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold shrink-0"
                        >
                          Cancel Booking
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-red-900">
                          <AlertTriangle className="w-4 h-4 text-red-700" />
                          <span>Confirm reservation cancellation?</span>
                        </div>
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Reason for cancellation"
                          className="w-full px-3 py-1.5 rounded-lg border border-red-200 text-xs bg-white"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmingCancel(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium"
                          >
                            Keep Stay
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCancelConfirmed()}
                            className="px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold"
                          >
                            Confirm Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
