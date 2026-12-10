import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  UserCog,
  Star,
  Plus,
  FileText,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { Booking } from '../../types/index.ts';
import { DashboardShell } from '../../components/dashboard/DashboardShell.tsx';
import { PrintableInvoiceModal } from '../../components/dashboard/PrintableInvoiceModal.tsx';

export function GuestDashboard() {
  const {
    currentUser,
    guestBookings,
    guestPayments,
    categories,
    reviews,
    loadGuestPortalData,
    openBookingModal,
    cancelBooking,
    updateProfile,
    submitReview,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'bookings' | 'profile' | 'reviews'>('overview');
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('Change in travel schedule');
  const [actionMessage, setActionMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileNationality, setProfileNationality] = useState(currentUser?.nationality || '');

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revCategory, setRevCategory] = useState(categories[0]?.name || 'King / Executive Suite');
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    void loadGuestPortalData();
  }, [loadGuestPortalData]);

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name);
      setProfilePhone(currentUser.phone);
      setProfileNationality(currentUser.nationality);
    }
  }, [currentUser]);

  const handleConfirmCancel = async (bookingId: string) => {
    setActionMessage(null);
    const res = await cancelBooking(bookingId, cancelReason);
    setCancelTargetId(null);
    if (!res.ok) {
      setActionMessage({ type: 'err', text: res.error || 'Cancellation denied.' });
      return;
    }
    setActionMessage({ type: 'ok', text: 'Reservation cancelled per Sumeya Hotel policy.' });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);
    const res = await updateProfile({
      name: profileName,
      phone: profilePhone,
      nationality: profileNationality,
    });
    if (!res.ok) {
      setActionMessage({ type: 'err', text: res.error || 'Could not update profile.' });
      return;
    }
    setActionMessage({ type: 'ok', text: 'Your guest profile has been updated.' });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);
    const res = await submitReview({
      rating: revRating,
      roomCategoryName: revCategory,
      title: revTitle,
      comment: revComment,
      guestLocation: currentUser?.nationality || 'Ethiopia',
    });
    if (!res.ok) {
      setActionMessage({ type: 'err', text: res.error || 'Could not publish review.' });
      return;
    }
    setRevTitle('');
    setRevComment('');
    setActionMessage({ type: 'ok', text: 'Thank you! Your review is now live on the website.' });
  };

  const activeStays = guestBookings.filter((b) =>
    ['confirmed', 'checked_in', 'pending'].includes(b.status)
  );
  const totalSpent = guestBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.paidAmountETB, 0);

  return (
    <DashboardShell
      portalTitle="My Account"
      portalSubtitle="Stays & Reservations"
      activeTab={tab}
      onSelectTab={(id) => {
        setActionMessage(null);
        setTab(id as typeof tab);
      }}
      navItems={[
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'bookings', label: 'My Reservations', icon: <CalendarCheck className="w-4 h-4" /> },
        { id: 'profile', label: 'Personal Profile', icon: <UserCog className="w-4 h-4" /> },
        { id: 'reviews', label: 'Ratings & Reviews', icon: <Star className="w-4 h-4" /> },
      ]}
    >
      <div className="space-y-6">
        {actionMessage && (
          <div
            className={`rounded-xl px-4 py-3 text-sm border flex items-center gap-2 ${
              actionMessage.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {actionMessage.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#0F3D3E]">
                  Welcome back, {currentUser?.name}
                </h2>
                <p className="text-sm text-slate-600">
                  Manage your Sumeya Hotel reservations, invoices, profile, and Harar stay reviews.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-sm font-semibold"
              >
                <Plus className="w-4 h-4 text-[#E2BE5B]" />
                <span>Book a New Room</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Active / Upcoming Stays</p>
                <p className="text-3xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {activeStays.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Total Paid to Date</p>
                <p className="text-3xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {formatBirr(totalSpent)}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Sumeya Loyalty Points</p>
                <p className="text-3xl font-mono font-bold text-[#C59B27] mt-1 tabular-nums">
                  {currentUser?.loyaltyPoints || 0} pts
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">Recent Reservations</h3>
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className="text-xs font-semibold text-[#C59B27] hover:underline"
                >
                  View All ({guestBookings.length})
                </button>
              </div>

              {guestBookings.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No reservations linked to {currentUser?.email} yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {guestBookings.slice(0, 3).map((b) => (
                    <div
                      key={b.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#0F3D3E]">
                          {b.reference} · Room {b.roomNumber}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {b.checkInDate} → {b.checkOutDate} ({b.nights} nights)
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase text-slate-600">
                          {b.status.replace('_', ' ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedInvoiceBooking(b)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50"
                        >
                          View Folio
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif font-bold text-[#0F3D3E]">
                Reservation History & Folios
              </h2>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="px-4 py-2 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
              >
                + New Reservation
              </button>
            </div>

            {guestBookings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                You have no past or upcoming reservations yet.
              </div>
            ) : (
              <div className="space-y-4">
                {guestBookings.map((b) => {
                  const catName =
                    categories.find((c) => c.id === b.categoryId)?.name || b.categoryId;
                  const canCancel = b.status === 'confirmed' || b.status === 'pending';

                  return (
                    <div
                      key={b.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            {catName} · Room {b.roomNumber} · Status:{' '}
                            <span className="font-bold uppercase text-[#0F3D3E]">
                              {b.status.replace('_', ' ')}
                            </span>
                          </p>
                          <h3 className="font-mono font-bold text-lg text-[#0F3D3E] mt-0.5">
                            {b.reference}
                          </h3>
                          <p className="text-xs text-slate-600 tabular-nums mt-1">
                            Check-in {b.checkInDate} → Check-out {b.checkOutDate} ({b.nights} nights)
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-slate-500">Total / Balance Due</p>
                          <p className="font-mono font-bold text-base text-[#0F3D3E] tabular-nums">
                            {formatBirr(b.totalAmountETB)}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({formatBirr(b.balanceDueETB)} due)
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoiceBooking(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Confirmation & Invoice</span>
                        </button>

                        {canCancel && cancelTargetId !== b.id && (
                          <button
                            type="button"
                            onClick={() => setCancelTargetId(b.id)}
                            className="px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
                          >
                            Cancel Reservation
                          </button>
                        )}
                      </div>

                      {cancelTargetId === b.id && (
                        <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-red-900">
                            <AlertTriangle className="w-4 h-4 text-red-700" />
                            <span>Confirm cancellation of {b.reference}?</span>
                          </div>
                          <input
                            type="text"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setCancelTargetId(null)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium"
                            >
                              Keep Stay
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleConfirmCancel(b.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold"
                            >
                              Yes, Cancel Stay
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl">
            <h2 className="text-2xl font-serif font-bold text-[#0F3D3E] mb-1">
              Personal Profile Information
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Used to pre-fill your Harar hotel check-in registration and folio receipts.
            </p>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Email
                </label>
                <input
                  type="email"
                  disabled
                  value={currentUser?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nationality
                  </label>
                  <input
                    type="text"
                    required
                    value={profileNationality}
                    onChange={(e) => setProfileNationality(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253]"
              >
                Save Profile Changes
              </button>
            </form>
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-serif font-bold text-[#0F3D3E] mb-1">
                Submit a Stay Review
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Share your experience with future Sumeya Hotel guests.
              </p>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Star Rating
                  </label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Satisfactory</option>
                    <option value={2}>2 Stars — Needs Improvement</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room Category
                  </label>
                  <select
                    value={revCategory}
                    onChange={(e) => setRevCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="e.g. Wonderful quiet balcony & service"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Comments
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Tell us about your room, breakfast, or concierge experience..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253]"
                >
                  Publish Guest Review
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Published Hotel Reviews ({reviews.length})
              </h3>
              {reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#0F3D3E]">{r.title}</span>
                    <span className="font-mono text-xs font-bold text-[#C59B27]">
                      {r.rating}/5 ★
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>
                  <p className="text-[11px] text-slate-400">
                    {r.guestName} · {r.roomCategoryName} · {r.stayDate}
                  </p>
                  {r.managerReply && (
                    <div className="mt-2 bg-[#FAF8F5] p-3 rounded-xl text-xs text-slate-700">
                      <span className="font-semibold text-[#0F3D3E]">Management Reply: </span>
                      {r.managerReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <PrintableInvoiceModal
        booking={selectedInvoiceBooking}
        payments={guestPayments}
        onClose={() => setSelectedInvoiceBooking(null)}
      />
    </DashboardShell>
  );
}
