import React, { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Receipt,
  BarChart3,
  PlusCircle,
  Percent,
  Printer,
  Download,
  Search,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { Booking, BookingChargeItem, PaymentMethod } from '../../types/index.ts';
import { DashboardShell } from '../../components/dashboard/DashboardShell.tsx';
import { PrintableInvoiceModal } from '../../components/dashboard/PrintableInvoiceModal.tsx';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Telebirr',
  'CBE Birr',
  'Bank Transfer',
  'Cash (ETB)',
  'Card / POS',
];

export function CashierDashboard() {
  const {
    cashierBookings,
    cashierPayments,
    loadCashierData,
    addBookingCharge,
    applyBookingDiscount,
    processPayment,
    updateBookingStatus,
  } = useApp();

  const [tab, setTab] = useState<'billing' | 'payments' | 'reports'>('billing');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'unpaid' | 'partial' | 'paid'>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');

  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [chargeTarget, setChargeTarget] = useState<Booking | null>(null);
  const [discountTarget, setDiscountTarget] = useState<Booking | null>(null);
  const [payTarget, setPayTarget] = useState<Booking | null>(null);

  // Form states
  const [chgDesc, setChgDesc] = useState('Room Service Dining');
  const [chgCat, setChgCat] = useState<BookingChargeItem['category']>('Dining');
  const [chgQty, setChgQty] = useState(1);
  const [chgPrice, setChgPrice] = useState(650);

  const [discountAmount, setDiscountAmount] = useState(0);

  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Telebirr');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    void loadCashierData();
  }, [loadCashierData]);

  const filteredBookings = useMemo(() => {
    return cashierBookings.filter((b) => {
      if (b.status === 'cancelled') return false;
      if (paymentFilter !== 'all' && b.paymentStatus !== paymentFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.guestName.toLowerCase().includes(q) ||
          b.reference.toLowerCase().includes(q) ||
          b.roomNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cashierBookings, paymentFilter, searchQuery]);

  const filteredPayments = useMemo(() => {
    return cashierPayments.filter((p) => {
      if (methodFilter !== 'all' && p.method !== methodFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.guestName.toLowerCase().includes(q) ||
          p.receiptNumber.toLowerCase().includes(q) ||
          p.bookingReference.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cashierPayments, methodFilter, searchQuery]);

  const totalCollected = cashierPayments.reduce((sum, p) => sum + p.amountETB, 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCollected = cashierPayments
    .filter((p) => p.createdAt.slice(0, 10) === todayStr)
    .reduce((sum, p) => sum + p.amountETB, 0);
  const outstandingBalance = cashierBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.balanceDueETB, 0);
  const settledCount = cashierBookings.filter((b) => b.paymentStatus === 'paid').length;

  const methodBreakdownData = useMemo(() => {
    return PAYMENT_METHODS.map((m) => ({
      method: m.replace(' (ETB)', ''),
      amount: cashierPayments
        .filter((p) => p.method === m)
        .reduce((sum, p) => sum + p.amountETB, 0),
    }));
  }, [cashierPayments]);

  const handleAddCharge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chargeTarget) return;
    setFeedback(null);
    const res = await addBookingCharge(chargeTarget.id, {
      description: chgDesc,
      category: chgCat,
      quantity: chgQty,
      unitPriceETB: chgPrice,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to add charge.' });
      return;
    }
    setChargeTarget(null);
    setFeedback({ type: 'ok', text: `Charge added to folio ${chargeTarget.reference}.` });
  };

  const handleApplyDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountTarget) return;
    setFeedback(null);
    const res = await applyBookingDiscount(discountTarget.id, discountAmount);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to apply discount.' });
      return;
    }
    setDiscountTarget(null);
    setFeedback({ type: 'ok', text: `Discount updated on folio ${discountTarget.reference}.` });
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    setFeedback(null);
    const res = await processPayment({
      bookingId: payTarget.id,
      amountETB: payAmount,
      method: payMethod,
      transactionRef: payRef,
      notes: payNotes,
    });
    if (!res.ok || !res.payment) {
      setFeedback({ type: 'err', text: res.error || 'Payment failed.' });
      return;
    }
    setPayTarget(null);
    setPayRef('');
    setPayNotes('');
    setFeedback({
      type: 'ok',
      text: `Payment recorded! Receipt ${res.payment.receiptNumber} issued for ${formatBirr(res.payment.amountETB)}.`,
    });
  };

  const handleExportCsv = () => {
    const header = 'Receipt,BookingRef,Guest,Room,Method,AmountETB,TransactionRef,Cashier,Date\n';
    const rows = cashierPayments
      .map(
        (p) =>
          `"${p.receiptNumber}","${p.bookingReference}","${p.guestName}","${p.roomNumber}","${p.method}",${p.amountETB},"${p.transactionRef || ''}","${p.processedByName}","${p.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sumeya-cashier-payments-${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      portalTitle="Cashier Desk"
      portalSubtitle="Front Desk Billing & Receipts"
      activeTab={tab}
      onSelectTab={(id) => {
        setFeedback(null);
        setTab(id as typeof tab);
      }}
      navItems={[
        { id: 'billing', label: 'Guest Folios & Billing', icon: <CreditCard className="w-4 h-4" /> },
        { id: 'payments', label: 'Payment History', icon: <Receipt className="w-4 h-4" /> },
        { id: 'reports', label: 'Daily & Monthly Reports', icon: <BarChart3 className="w-4 h-4" /> },
      ]}
    >
      <div className="space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Collected Today</p>
            <p className="text-2xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
              {formatBirr(todayCollected)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Monthly Total Collected</p>
            <p className="text-2xl font-mono font-bold text-emerald-700 mt-1 tabular-nums">
              {formatBirr(totalCollected)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Outstanding Receivables</p>
            <p className="text-2xl font-mono font-bold text-amber-700 mt-1 tabular-nums">
              {formatBirr(outstandingBalance)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Paid Folios / Receipts</p>
            <p className="text-2xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
              {settledCount} / {cashierPayments.length}
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-sm border flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: GUEST FOLIOS & BILLING */}
        {tab === 'billing' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guest, reference, or room..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                {(['all', 'unpaid', 'partial', 'paid'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPaymentFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                      paymentFilter === st
                        ? 'bg-white text-[#0F3D3E] shadow-xs'
                        : 'text-slate-600 hover:text-[#0F3D3E]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Reference / Guest</th>
                    <th className="py-3 px-4 font-semibold">Room & Dates</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Total</th>
                    <th className="py-3 px-4 font-semibold text-right">Paid</th>
                    <th className="py-3 px-4 font-semibold text-right">Balance</th>
                    <th className="py-3 px-4 font-semibold text-right">Cashier Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-mono font-bold text-[#0F3D3E]">{b.reference}</p>
                        <p className="text-slate-600">{b.guestName}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0F3D3E]">Room {b.roomNumber}</p>
                        <p className="font-mono text-slate-500 tabular-nums">
                          {b.checkInDate} → {b.checkOutDate}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold uppercase text-slate-700">
                          {b.status.replace('_', ' ')}
                        </p>
                        <p
                          className={`font-bold uppercase ${
                            b.paymentStatus === 'paid'
                              ? 'text-emerald-700'
                              : b.paymentStatus === 'partial'
                              ? 'text-amber-700'
                              : 'text-red-700'
                          }`}
                        >
                          {b.paymentStatus}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                        {formatBirr(b.totalAmountETB)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700">
                        {formatBirr(b.paidAmountETB)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#0F3D3E]">
                        {formatBirr(b.balanceDueETB)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setChargeTarget(b);
                              setChgDesc('Room Service Dining');
                              setChgPrice(650);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold"
                          >
                            <PlusCircle className="w-3 h-3" />
                            <span>Charge</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDiscountTarget(b);
                              setDiscountAmount(b.discountETB);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold"
                          >
                            <Percent className="w-3 h-3" />
                            <span>Disc</span>
                          </button>

                          {b.balanceDueETB > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setPayTarget(b);
                                setPayAmount(b.balanceDueETB);
                              }}
                              className="px-2 py-1 rounded-lg bg-[#C59B27] hover:bg-[#AD861E] text-white text-[11px] font-semibold"
                            >
                              Collect Pay
                            </button>
                          )}

                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => void updateBookingStatus(b.id, 'checked_in')}
                              className="px-2 py-1 rounded-lg bg-[#0F3D3E] text-white text-[11px] font-semibold"
                            >
                              Check In
                            </button>
                          )}

                          {b.status === 'checked_in' && (
                            <button
                              type="button"
                              onClick={() => void updateBookingStatus(b.id, 'checked_out')}
                              className="px-2 py-1 rounded-lg bg-slate-800 text-white text-[11px] font-semibold"
                            >
                              Check Out
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label={`Print invoice for ${b.reference}`}
                            onClick={() => setInvoiceBooking(b)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENT HISTORY */}
        {tab === 'payments' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value as 'all' | PaymentMethod)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="all">All Payment Methods</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-slate-500">
                  Showing {filteredPayments.length} receipt(s)
                </span>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Receipt #</th>
                    <th className="py-3 px-4 font-semibold">Guest / Folio</th>
                    <th className="py-3 px-4 font-semibold">Method & Ref</th>
                    <th className="py-3 px-4 font-semibold">Cashier</th>
                    <th className="py-3 px-4 font-semibold">Timestamp</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                    <th className="py-3 px-4 font-semibold text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((p) => {
                    const matchedBooking = cashierBookings.find((b) => b.id === p.bookingId);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-[#0F3D3E]">
                          {p.receiptNumber}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{p.guestName}</p>
                          <p className="font-mono text-slate-500">
                            {p.bookingReference} · Room {p.roomNumber}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800">{p.method}</p>
                          {p.transactionRef && (
                            <p className="font-mono text-slate-400">{p.transactionRef}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{p.processedByName}</td>
                        <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">
                          {p.createdAt.slice(0, 16).replace('T', ' ')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 tabular-nums">
                          {formatBirr(p.amountETB)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {matchedBooking && (
                            <button
                              type="button"
                              onClick={() => setInvoiceBooking(matchedBooking)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold"
                            >
                              View Invoice
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: REPORTS */}
        {tab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                    Collections by Payment Channel
                  </h2>
                  <p className="text-xs text-slate-500">Total ETB settled across cashier methods</p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report CSV</span>
                </button>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={methodBreakdownData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="method" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val: number) => formatBirr(val)} />
                    <Bar dataKey="amount" fill="#0F3D3E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Cashier Reconciliation Summary
              </h3>
              <div className="divide-y divide-slate-100 text-sm">
                {methodBreakdownData.map((row) => (
                  <div key={row.method} className="py-3 flex justify-between">
                    <span className="text-slate-600">{row.method}</span>
                    <span className="font-mono font-bold text-[#0F3D3E] tabular-nums">
                      {formatBirr(row.amount)}
                    </span>
                  </div>
                ))}
                <div className="py-3 flex justify-between font-bold text-base text-[#C59B27]">
                  <span>Gross Cash & Digital Receipts</span>
                  <span className="font-mono tabular-nums">{formatBirr(totalCollected)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Additional Charge Modal */}
      {chargeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-[#0F3D3E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif font-semibold">
                Add Charge · {chargeTarget.reference}
              </h3>
              <button
                type="button"
                onClick={() => setChargeTarget(null)}
                aria-label="Close modal"
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddCharge} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Charge Category
                </label>
                <select
                  value={chgCat}
                  onChange={(e) => setChgCat(e.target.value as BookingChargeItem['category'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {['Dining', 'Transport', 'Laundry', 'Wellness', 'Business', 'Other'].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Item Description
                </label>
                <input
                  type="text"
                  required
                  value={chgDesc}
                  onChange={(e) => setChgDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={chgQty}
                    onChange={(e) => setChgQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unit Price (ETB)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={chgPrice}
                    onChange={(e) => setChgPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold"
              >
                Post Charge to Guest Folio
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Discount Modal */}
      {discountTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-[#0F3D3E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif font-semibold">
                Apply Discount · {discountTarget.reference}
              </h3>
              <button
                type="button"
                onClick={() => setDiscountTarget(null)}
                aria-label="Close modal"
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleApplyDiscount} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Discount Amount (ETB)
                </label>
                <input
                  type="number"
                  min={0}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold"
              >
                Recalculate Folio Taxes & Total
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Collect Payment Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-[#0F3D3E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-serif font-semibold">
                Collect Payment · {payTarget.reference}
              </h3>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                aria-label="Close payment modal"
                className="p-1 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-5 space-y-4">
              <div className="rounded-xl bg-[#FAF8F5] p-3 text-xs flex justify-between">
                <span className="text-slate-600">Current Balance Due</span>
                <span className="font-mono font-bold text-[#0F3D3E] tabular-nums">
                  {formatBirr(payTarget.balanceDueETB)}
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Amount (ETB)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Method
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transaction / Bank Reference (optional)
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="e.g. TB-992011 or CBE-4102"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cashier Note
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Settlement notes"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#C59B27] hover:bg-[#AD861E] text-white text-sm font-semibold"
              >
                Confirm Payment & Issue Receipt
              </button>
            </form>
          </div>
        </div>
      )}

      <PrintableInvoiceModal
        booking={invoiceBooking}
        payments={cashierPayments}
        onClose={() => setInvoiceBooking(null)}
      />
    </DashboardShell>
  );
}
