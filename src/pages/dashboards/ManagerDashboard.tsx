import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  CalendarClock,
  ClipboardCheck,
  MessageSquare,
  Users,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { RoomStatus } from '../../types/index.ts';
import { DashboardShell } from '../../components/dashboard/DashboardShell.tsx';

export function ManagerDashboard() {
  const {
    rooms,
    categories,
    occupancyRate,
    managerData,
    loadManagerData,
    updateBookingStatus,
    updateRoomStatus,
    createHousekeepingTask,
    updateHousekeepingStatus,
    createMaintenanceTicket,
    updateMaintenanceStatus,
    updateOrderStatus,
    updateTourStatus,
    moderateReview,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'reservations' | 'rooms' | 'guest_ops' | 'staff'>(
    'overview'
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Housekeeping & Maintenance forms
  const [hkRoom, setHkRoom] = useState(rooms[0]?.roomNumber || '101');
  const [hkStaff, setHkStaff] = useState('Tigist Hailu');
  const [hkType, setHkType] = useState<'Turnover Clean' | 'Deep Clean' | 'Linen Refresh' | 'Inspection'>(
    'Turnover Clean'
  );
  const [mntRoom, setMntRoom] = useState(rooms[0]?.roomNumber || '101');
  const [mntDesc, setMntDesc] = useState('');

  useEffect(() => {
    void loadManagerData();
  }, [loadManagerData]);

  const availableRooms = rooms.filter((r) => r.status === 'available').length;
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied').length;
  const reservedRooms = rooms.filter((r) => r.status === 'reserved').length;

  const totalRevenue = managerData.payments.reduce((sum, p) => sum + p.amountETB, 0);
  const totalExpenses = managerData.expenses.reduce((sum, e) => sum + e.amountETB, 0);
  const cancelledCount = managerData.bookings.filter((b) => b.status === 'cancelled').length;

  const revenueTrendData = useMemo(
    () => [
      { period: 'Mon', revenue: 18400, occupancy: 64 },
      { period: 'Tue', revenue: 21200, occupancy: 72 },
      { period: 'Wed', revenue: 19800, occupancy: 68 },
      { period: 'Thu', revenue: 25600, occupancy: 81 },
      { period: 'Fri', revenue: 29400, occupancy: 88 },
      { period: 'Sat', revenue: 34200, occupancy: 92 },
      { period: 'Today', revenue: Math.max(12000, Math.round(totalRevenue * 0.35)), occupancy: occupancyRate },
    ],
    [totalRevenue, occupancyRate]
  );

  const categoryPerformance = useMemo(() => {
    return categories.map((c) => {
      const catRevenue = managerData.bookings
        .filter((b) => b.categoryId === c.id && b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.totalAmountETB, 0);
      return {
        category: c.name.replace(' Room', '').replace(' Suite', ''),
        revenue: catRevenue,
      };
    });
  }, [categories, managerData.bookings]);

  const handleAddHk = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createHousekeepingTask({
      roomNumber: hkRoom,
      taskType: hkType,
      assignedStaff: hkStaff,
      priority: 'normal',
    });
    if (res.ok) setFeedback(`Housekeeping task scheduled for Room ${hkRoom}.`);
  };

  const handleAddMnt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mntDesc.trim()) return;
    const res = await createMaintenanceTicket({
      roomNumber: mntRoom,
      category: 'Furniture',
      description: mntDesc,
      priority: 'medium',
    });
    if (res.ok) {
      setMntDesc('');
      setFeedback(`Maintenance ticket logged for Room ${mntRoom}.`);
    }
  };

  return (
    <DashboardShell
      portalTitle="Manager Operations"
      portalSubtitle="Analytics & Daily Controls"
      activeTab={tab}
      onSelectTab={(id) => {
        setFeedback(null);
        setTab(id as typeof tab);
      }}
      navItems={[
        { id: 'overview', label: 'Analytics & KPIs', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'reservations', label: 'Reservations & Front Desk', icon: <CalendarClock className="w-4 h-4" /> },
        { id: 'rooms', label: 'Rooms & Housekeeping', icon: <BedDouble className="w-4 h-4" /> },
        { id: 'guest_ops', label: 'Reviews, Dining & Tours', icon: <MessageSquare className="w-4 h-4" /> },
        { id: 'staff', label: 'Staff & Financial Audit', icon: <Users className="w-4 h-4" /> },
      ]}
    >
      <div className="space-y-6">
        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* TAB 1: ANALYTICS & KPIs */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Total Rooms</p>
                <p className="text-2xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {rooms.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Available Ready</p>
                <p className="text-2xl font-mono font-bold text-emerald-700 mt-1 tabular-nums">
                  {availableRooms}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Occupied / Reserved</p>
                <p className="text-2xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {occupiedRooms} / {reservedRooms}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Occupancy Rate</p>
                <p className="text-2xl font-mono font-bold text-[#C59B27] mt-1 tabular-nums">
                  {occupancyRate}%
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs text-slate-500">Net Collected</p>
                <p className="text-2xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {formatBirr(totalRevenue)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E] mb-1">
                  Weekly Revenue & Occupancy Trend
                </h2>
                <p className="text-xs text-slate-500 mb-4">Daily room revenue across Harar operations</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: number) => formatBirr(v)} />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#0F3D3E"
                        fill="#C59B27"
                        fillOpacity={0.22}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E] mb-1">
                  Revenue by Room Category
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Active reservations: {managerData.bookings.length - cancelledCount} · Cancelled:{' '}
                  {cancelledCount}
                </p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: number) => formatBirr(v)} />
                      <Bar dataKey="revenue" fill="#0F3D3E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RESERVATIONS & CHECK-IN/OUT */}
        {tab === 'reservations' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Reservations & Front Desk Check-In / Out
              </h2>
              <span className="text-xs text-slate-500">
                {managerData.bookings.length} total bookings
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Reference / Guest</th>
                    <th className="py-3 px-4 font-semibold">Room</th>
                    <th className="py-3 px-4 font-semibold">Dates</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Folio Total</th>
                    <th className="py-3 px-4 font-semibold text-right">Front Desk Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {managerData.bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-mono font-bold text-[#0F3D3E]">{b.reference}</p>
                        <p className="text-slate-600">{b.guestName}</p>
                      </td>
                      <td className="py-3 px-4 font-semibold">Room {b.roomNumber}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                        {b.checkInDate} → {b.checkOutDate}
                      </td>
                      <td className="py-3 px-4 font-bold uppercase text-slate-700">
                        {b.status.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatBirr(b.totalAmountETB)}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b.id, 'checked_in')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0F3D3E] text-white font-semibold"
                          >
                            Check In
                          </button>
                        )}
                        {b.status === 'checked_in' && (
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b.id, 'checked_out')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#C59B27] text-white font-semibold"
                          >
                            Check Out
                          </button>
                        )}
                        {['confirmed', 'pending'].includes(b.status) && (
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b.id, 'cancelled')}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 font-semibold"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ROOMS, HOUSEKEEPING & MAINTENANCE */}
        {tab === 'rooms' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Live Floor Room Inventory & Status Control
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 bg-[#FAF8F5]/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-base text-[#0F3D3E]">
                        Room {room.roomNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">Floor {room.floor}</span>
                    </div>
                    <select
                      aria-label={`Status for Room ${room.roomNumber}`}
                      value={room.status}
                      onChange={(e) => void updateRoomStatus(room.id, e.target.value as RoomStatus)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold capitalize"
                    >
                      {['available', 'occupied', 'reserved', 'cleaning', 'maintenance'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Housekeeping */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E] flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#C59B27]" />
                  <span>Housekeeping Board</span>
                </h3>
                <form onSubmit={handleAddHk} className="flex flex-wrap gap-2">
                  <select
                    value={hkRoom}
                    onChange={(e) => setHkRoom(e.target.value)}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.roomNumber}>
                        Room {r.roomNumber}
                      </option>
                    ))}
                  </select>
                  <select
                    value={hkType}
                    onChange={(e) => setHkType(e.target.value as typeof hkType)}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="Turnover Clean">Turnover Clean</option>
                    <option value="Deep Clean">Deep Clean</option>
                    <option value="Linen Refresh">Linen Refresh</option>
                    <option value="Inspection">Inspection</option>
                  </select>
                  <input
                    type="text"
                    value={hkStaff}
                    onChange={(e) => setHkStaff(e.target.value)}
                    className="flex-1 min-w-[120px] px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                  >
                    Assign
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs">
                  {managerData.housekeeping.map((hk) => (
                    <div key={hk.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0F3D3E]">
                          Room {hk.roomNumber} · {hk.taskType}
                        </p>
                        <p className="text-slate-500">Staff: {hk.assignedStaff}</p>
                      </div>
                      <select
                        value={hk.status}
                        onChange={(e) =>
                          void updateHousekeepingStatus(hk.id, e.target.value as typeof hk.status)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maintenance */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Maintenance & Engineering Tickets
                </h3>
                <form onSubmit={handleAddMnt} className="flex flex-wrap gap-2">
                  <select
                    value={mntRoom}
                    onChange={(e) => setMntRoom(e.target.value)}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.roomNumber}>
                        Room {r.roomNumber}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={mntDesc}
                    onChange={(e) => setMntDesc(e.target.value)}
                    placeholder="Describe maintenance issue..."
                    className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                  >
                    Log Ticket
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs">
                  {managerData.maintenance.map((m) => (
                    <div key={m.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0F3D3E]">
                          Room {m.roomNumber} · {m.category}
                        </p>
                        <p className="text-slate-600">{m.description}</p>
                      </div>
                      <select
                        value={m.status}
                        onChange={(e) =>
                          void updateMaintenanceStatus(m.id, e.target.value as typeof m.status)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS, DINING & TOURS */}
        {tab === 'guest_ops' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Customer Satisfaction & Review Moderation
              </h2>
              <div className="space-y-4">
                {managerData.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#0F3D3E]">
                          {rev.title} ({rev.rating}/5 ★)
                        </p>
                        <p className="text-xs text-slate-500">
                          {rev.guestName} · {rev.roomCategoryName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={rev.status}
                          onChange={(e) =>
                            void moderateReview(rev.id, e.target.value as typeof rev.status)
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value="published">Published</option>
                          <option value="pending">Pending</option>
                          <option value="hidden">Hidden</option>
                        </select>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{rev.comment}</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[rev.id] ?? rev.managerReply ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                        }
                        placeholder="Write management response..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void moderateReview(rev.id, rev.status, replyDrafts[rev.id] || '')
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold"
                      >
                        Save Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Restaurant & Room Service Queue
                </h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {managerData.restaurantOrders.map((ord) => (
                    <div key={ord.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono font-bold text-[#0F3D3E]">
                          {ord.orderNumber} · {ord.guestName}
                        </p>
                        <p className="text-slate-500">
                          {ord.deliveryType} · {formatBirr(ord.totalETB)}
                        </p>
                      </div>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void updateOrderStatus(ord.id, e.target.value as typeof ord.status)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="received">Received</option>
                        <option value="preparing">Preparing</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Harar Cultural Tour Concierge
                </h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {managerData.tourInquiries.map((tour) => (
                    <div key={tour.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0F3D3E]">{tour.tourTitle}</p>
                        <p className="text-slate-500">
                          {tour.guestName} · {tour.preferredDate} ({tour.guestsCount} guests)
                        </p>
                      </div>
                      <select
                        value={tour.status}
                        onChange={(e) =>
                          void updateTourStatus(tour.id, e.target.value as typeof tour.status)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="new">New</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: STAFF & FINANCIAL AUDIT */}
        {tab === 'staff' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Staff Performance & Operational Metrics
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Staff Member</th>
                      <th className="py-3 px-4 font-semibold">Department</th>
                      <th className="py-3 px-4 font-semibold text-right">Tasks Done</th>
                      <th className="py-3 px-4 font-semibold text-right">Cashier Tx</th>
                      <th className="py-3 px-4 font-semibold text-right">Guest Rating</th>
                      <th className="py-3 px-4 font-semibold text-right">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {managerData.staffMetrics.map((m) => (
                      <tr key={m.staffId}>
                        <td className="py-3 px-4 font-semibold text-[#0F3D3E]">{m.name}</td>
                        <td className="py-3 px-4 text-slate-600">{m.department}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.tasksCompleted}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.transactionsProcessed}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#C59B27] font-bold">
                          {m.satisfactionScore.toFixed(1)} / 5
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                          {m.attendanceRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Cashier Transaction Monitor
                </h3>
                <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                  {managerData.payments.map((p) => (
                    <div key={p.id} className="py-2.5 flex justify-between">
                      <div>
                        <p className="font-mono font-bold text-[#0F3D3E]">
                          {p.receiptNumber} · {p.method}
                        </p>
                        <p className="text-slate-500">
                          {p.guestName} · Processed by {p.processedByName}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {formatBirr(p.amountETB)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Financial & Expense Overview
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#FAF8F5] p-3.5 rounded-xl">
                    <span className="text-slate-500 block">Revenue Collected</span>
                    <span className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                      {formatBirr(totalRevenue)}
                    </span>
                  </div>
                  <div className="bg-[#FAF8F5] p-3.5 rounded-xl">
                    <span className="text-slate-500 block">Operating Expenses</span>
                    <span className="font-mono text-lg font-bold text-red-700 tabular-nums">
                      {formatBirr(totalExpenses)}
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {managerData.expenses.map((exp) => (
                    <div key={exp.id} className="py-2.5 flex justify-between">
                      <div>
                        <p className="font-semibold text-slate-800">{exp.category}</p>
                        <p className="text-slate-500">{exp.description}</p>
                      </div>
                      <span className="font-mono font-semibold text-red-700 tabular-nums">
                        -{formatBirr(exp.amountETB)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
