import React, { useEffect, useMemo, useState } from 'react';
import { X, CheckCircle2, Calendar, Users, BedDouble, Sparkles, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import {
  calculateBookingPricing,
  calculateNights,
  formatBirr,
  isValidDateRange,
} from '../../utils/bookingMath.ts';
import type { Booking, RoomCategory, RoomCategoryId } from '../../types/index.ts';
import { HotelImage } from '../common/HotelImage.tsx';

export function BookingModal() {
  const {
    bookingModalOpen,
    closeBookingModal,
    bookingPrefill,
    categories,
    offers,
    settings,
    currentUser,
    checkAvailability,
    createBooking,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [checkInDate, setCheckInDate] = useState(bookingPrefill.checkIn);
  const [checkOutDate, setCheckOutDate] = useState(bookingPrefill.checkOut);
  const [adults, setAdults] = useState(bookingPrefill.guests || 1);
  const [children, setChildren] = useState(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<RoomCategoryId>(
    bookingPrefill.categoryId && bookingPrefill.categoryId !== 'all'
      ? bookingPrefill.categoryId
      : 'double-twin'
  );
  const [preferBalcony, setPreferBalcony] = useState(true);
  const [promoCode, setPromoCode] = useState('');

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('+251 91 ');
  const [nationality, setNationality] = useState('Ethiopia');
  const [specialRequests, setSpecialRequests] = useState('');

  const [availabilityMap, setAvailabilityMap] = useState<
    Record<string, { availableCount: number; meetsCapacity: boolean }>
  >({});
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (bookingModalOpen) {
      setCheckInDate(bookingPrefill.checkIn);
      setCheckOutDate(bookingPrefill.checkOut);
      setAdults(bookingPrefill.guests || 1);
      if (bookingPrefill.categoryId && bookingPrefill.categoryId !== 'all') {
        setSelectedCategoryId(bookingPrefill.categoryId);
      }
      if (currentUser) {
        setGuestName(currentUser.name);
        setGuestEmail(currentUser.email);
        setGuestPhone(currentUser.phone);
        setNationality(currentUser.nationality || 'Ethiopia');
      }
      setStep(1);
      setError(null);
      setConfirmedBooking(null);
    }
  }, [bookingModalOpen, bookingPrefill, currentUser]);

  useEffect(() => {
    if (!bookingModalOpen) return;
    if (!isValidDateRange(checkInDate, checkOutDate)) return;

    let cancelled = false;
    setLoadingAvail(true);
    checkAvailability(checkInDate, checkOutDate, adults + children).then((res) => {
      if (cancelled) return;
      setLoadingAvail(false);
      if (res.ok && res.availability) {
        const map: Record<string, { availableCount: number; meetsCapacity: boolean }> = {};
        res.availability.forEach((item) => {
          map[item.category.id] = {
            availableCount: item.availableCount,
            meetsCapacity: item.meetsCapacity,
          };
        });
        setAvailabilityMap(map);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [bookingModalOpen, checkInDate, checkOutDate, adults, children, checkAvailability]);

  const selectedCategory: RoomCategory | undefined = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || categories[0],
    [categories, selectedCategoryId]
  );

  const nights = calculateNights(checkInDate, checkOutDate);
  const appliedOffer = useMemo(
    () =>
      offers.find(
        (o) => o.active && promoCode.trim().toUpperCase() === o.code.toUpperCase()
      ),
    [offers, promoCode]
  );

  const pricing = useMemo(() => {
    const rate = selectedCategory?.baseRateETB || 3200;
    const effectiveNights = Math.max(1, nights);
    const discountETB = appliedOffer
      ? Math.round((rate * effectiveNights * appliedOffer.discountPercent) / 100)
      : 0;
    return calculateBookingPricing({
      roomRateETB: rate,
      nights: effectiveNights,
      additionalCharges: [],
      discountETB,
      vatRatePercent: settings.vatRatePercent,
      serviceChargePercent: settings.serviceChargePercent,
      paidAmountETB: 0,
    });
  }, [selectedCategory, nights, appliedOffer, settings]);

  if (!bookingModalOpen) return null;

  const handleConfirmReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidDateRange(checkInDate, checkOutDate)) {
      setError('Check-out date must be at least 1 night after check-in.');
      return;
    }
    setSubmitting(true);
    const res = await createBooking({
      guestName,
      guestEmail,
      guestPhone,
      nationality,
      categoryId: selectedCategoryId,
      checkInDate,
      checkOutDate,
      adults,
      children,
      specialRequests,
      promoCode: appliedOffer?.code,
      preferBalcony,
    });
    setSubmitting(false);

    if (!res.ok || !res.booking) {
      setError(res.error || 'Could not complete booking.');
      return;
    }
    setConfirmedBooking(res.booking);
    setStep(4);
  };

  return (
    <div
      className="booking-modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-wizard-title"
    >
      <div className="booking-modal-panel relative w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0F3D3E] text-white px-6 py-5 flex items-center justify-between no-print">
          <div>
            <p className="text-xs font-medium text-[#E2BE5B]">
              Sumeya Hotel · Charleville Avenue, Harar
            </p>
            <h2 id="booking-wizard-title" className="text-2xl font-serif font-semibold">
              {step === 4 ? 'Reservation Confirmed' : 'Reserve Your Stay'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeBookingModal}
            aria-label="Close booking wizard"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        {step < 4 && (
          <div className="px-6 py-3 bg-[#FAF8F5] border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600 no-print">
            {[
              { num: 1, label: '1. Dates & Guests' },
              { num: 2, label: '2. Select Room' },
              { num: 3, label: '3. Guest Details' },
            ].map((s) => (
              <span
                key={s.num}
                className={
                  step === s.num
                    ? 'text-[#0F3D3E] underline decoration-[#C59B27] decoration-2 underline-offset-4'
                    : step > s.num
                    ? 'text-emerald-700'
                    : 'text-slate-400'
                }
              >
                {s.label}
              </span>
            ))}
          </div>
        )}

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* STEP 1: DATES & OCCUPANCY */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Check-In Date (From {settings.checkInTime})
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Check-Out Date (Until {settings.checkOutTime})
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Adults
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <select
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      {[1, 2, 3].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Adult' : 'Adults'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Children
                  </label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {[0, 1, 2].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Child' : 'Children'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF8F5] p-4 flex items-center justify-between text-sm">
                <span className="text-slate-600">Length of Stay</span>
                <span className="font-mono font-bold text-[#0F3D3E] tabular-nums">
                  {nights > 0 ? `${nights} Night${nights > 1 ? 's' : ''}` : 'Invalid Date Range'}
                </span>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!isValidDateRange(checkInDate, checkOutDate)}
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white font-semibold text-sm disabled:opacity-50"
                >
                  Choose Room Category
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ROOM SELECTION */}
          {step === 2 && (
            <div className="space-y-4">
              {loadingAvail && (
                <p className="text-xs text-slate-500">Checking live Harar room inventory...</p>
              )}

              <div className="space-y-3">
                {categories.map((cat) => {
                  const avail = availabilityMap[cat.id];
                  const isAvailable = avail ? avail.availableCount > 0 : true;
                  const isSelected = selectedCategoryId === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`w-full text-left rounded-xl border p-3 sm:p-4 flex flex-col sm:flex-row gap-4 transition-colors ${
                        isSelected
                          ? 'border-[#0F3D3E] bg-[#FAF8F5]'
                          : 'border-slate-200 hover:border-slate-300'
                      } ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <HotelImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full sm:w-32 h-24 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif font-semibold text-base text-[#0F3D3E]">
                            {cat.name}
                          </h3>
                          <span className="font-mono font-bold text-sm text-[#0F3D3E] tabular-nums shrink-0">
                            {formatBirr(cat.baseRateETB)}/nt
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          {cat.bedConfig} · Up to {cat.maxGuests} guest(s) · {cat.sizeSqm} sqm
                        </p>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className={isAvailable ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                            {avail
                              ? isAvailable
                                ? `${avail.availableCount} room(s) open for your dates`
                                : 'Sold out for selected dates'
                              : 'Available'}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 text-[#C59B27] font-semibold">
                              <BedDouble className="w-3.5 h-3.5" /> Selected
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferBalcony}
                    onChange={(e) => setPreferBalcony(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F3D3E]"
                  />
                  <span>Request private balcony unit (when available)</span>
                </label>

                <div>
                  <div className="relative">
                    <Sparkles className="w-4 h-4 text-[#C59B27] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code (e.g. HARAR10, EXEC15)"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs uppercase"
                    />
                  </div>
                  {appliedOffer && (
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                      Applied: {appliedOffer.title} ({appliedOffer.discountPercent}% off room rate)
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white font-semibold text-sm"
                >
                  Continue to Guest Details
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: GUEST DETAILS & PRICE SUMMARY */}
          {step === 3 && (
            <form onSubmit={handleConfirmReservation} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Guest full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nationality / Country
                  </label>
                  <input
                    type="text"
                    required
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Special Requests (Airport pickup, quiet floor, Harar tour interest)
                </label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Optional arrival notes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {/* Itemized Estimate */}
              <div className="rounded-xl bg-[#FAF8F5] border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {selectedCategory?.name} × {nights} night(s)
                  </span>
                  <span className="font-mono tabular-nums">{formatBirr(pricing.roomSubtotalETB)}</span>
                </div>
                {appliedOffer && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo ({appliedOffer.code} · {appliedOffer.discountPercent}% off)</span>
                    <span className="font-mono tabular-nums">
                      -{formatBirr(Math.round((pricing.roomSubtotalETB * appliedOffer.discountPercent) / 100))}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Service Charge ({settings.serviceChargePercent}%)</span>
                  <span className="font-mono tabular-nums">{formatBirr(pricing.serviceChargeETB)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>VAT ({settings.vatRatePercent}%)</span>
                  <span className="font-mono tabular-nums">{formatBirr(pricing.taxETB)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-300 font-bold text-[#0F3D3E] text-base">
                  <span>Estimated Total (Pay at Hotel Desk)</span>
                  <span className="font-mono tabular-nums">{formatBirr(pricing.totalAmountETB)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-[#C59B27] hover:bg-[#AD861E] text-white font-semibold text-sm disabled:opacity-50"
                >
                  {submitting ? 'Confirming...' : 'Confirm Reservation'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: CONFIRMATION VOUCHER */}
          {step === 4 && confirmedBooking && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-emerald-950">
                    Your room at Sumeya Hotel is reserved
                  </h3>
                  <p className="text-xs text-emerald-800 mt-1">
                    Save your booking reference below to check your folio or modify your stay anytime.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">Confirmation Reference</p>
                    <p className="font-mono text-lg font-bold text-[#0F3D3E]">
                      {confirmedBooking.reference}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Assigned Room</p>
                    <p className="font-mono text-lg font-bold text-[#C59B27]">
                      Room {confirmedBooking.roomNumber}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="text-slate-500">Guest</p>
                    <p className="font-semibold text-slate-900">{confirmedBooking.guestName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Stay Dates</p>
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {confirmedBooking.checkInDate} → {confirmedBooking.checkOutDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Total Amount</p>
                    <p className="font-mono font-bold text-[#0F3D3E] tabular-nums">
                      {formatBirr(confirmedBooking.totalAmountETB)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Check-In Policy</p>
                    <p className="font-medium text-slate-800">{settings.checkInTime} · Smoke-Free</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="w-4 h-4" /> Print Confirmation
                </button>
                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="px-6 py-2.5 rounded-xl bg-[#0F3D3E] text-white font-semibold text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
