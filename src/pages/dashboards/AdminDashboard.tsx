import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  BedDouble,
  Sparkles,
  FileSpreadsheet,
  Settings,
  Activity,
  Trash2,
  Plus,
  Download,
  CheckCircle2,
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
import type {
  HotelExpense,
  HotelService,
  RoomCategoryId,
  SystemSettings,
  UserRole,
  WebsiteCMSContent,
} from '../../types/index.ts';
import { DashboardShell } from '../../components/dashboard/DashboardShell.tsx';

export function AdminDashboard() {
  const {
    categories,
    rooms,
    services,
    offers,
    settings,
    cms,
    occupancyRate,
    adminData,
    loadAdminData,
    createAdminUser,
    updateAdminUser,
    deleteAdminUser,
    updateRoomCategory,
    createAdminRoom,
    deleteAdminRoom,
    createAdminService,
    toggleAdminService,
    deleteAdminService,
    createAdminOffer,
    toggleAdminOffer,
    recordExpense,
    saveSystemSettings,
    moderateReview,
  } = useApp();

  const [tab, setTab] = useState<
    'overview' | 'users' | 'rooms' | 'services' | 'finance' | 'audit' | 'settings'
  >('overview');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // User creation form
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('+251 91 ');
  const [uRole, setURole] = useState<UserRole>('cashier');
  const [uDept, setUDept] = useState('Front Desk');
  const [uPass, setUPass] = useState('Sumeya@2026');

  // Room creation form
  const [rNum, setRNum] = useState('');
  const [rFloor, setRFloor] = useState(2);
  const [rCat, setRCat] = useState<RoomCategoryId>('double-twin');
  const [rBalcony, setRBalcony] = useState(true);
  const [rateDrafts, setRateDrafts] = useState<Record<string, number>>({});

  // Service & Offer forms
  const [sName, setSName] = useState('');
  const [sCat, setSCat] = useState<HotelService['category']>('Leisure');
  const [sDesc, setSDesc] = useState('');
  const [sPrice, setSPrice] = useState(0);

  const [oTitle, setOTitle] = useState('');
  const [oCode, setOCode] = useState('');
  const [oDiscount, setODiscount] = useState(15);
  const [oValidUntil, setOValidUntil] = useState(
    new Date(Date.now() + 86400000 * 60).toISOString().slice(0, 10)
  );

  // Expense form
  const [expCat, setExpCat] = useState<HotelExpense['category']>('Utilities');
  const [expDesc, setExpDesc] = useState('');
  const [expAmt, setExpAmt] = useState(0);

  // Settings & CMS drafts
  const [settingsDraft, setSettingsDraft] = useState<SystemSettings>(settings);
  const [cmsDraft, setCmsDraft] = useState<WebsiteCMSContent>(cms);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    setSettingsDraft(settings);
    setCmsDraft(cms);
  }, [settings, cms]);

  const totalRevenue = adminData.payments.reduce((sum, p) => sum + p.amountETB, 0);
  const totalExpenses = adminData.expenses.reduce((sum, e) => sum + e.amountETB, 0);
  const netPosition = totalRevenue - totalExpenses;

  const financeChartData = [
    { label: 'Collected Revenue', amount: totalRevenue },
    { label: 'Operating Expenses', amount: totalExpenses },
    { label: 'Net Operating Margin', amount: Math.max(0, netPosition) },
  ];

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await createAdminUser({
      name: uName,
      email: uEmail,
      phone: uPhone,
      nationality: 'Ethiopia',
      role: uRole,
      department: uDept,
      password: uPass,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to create user.' });
      return;
    }
    setUName('');
    setUEmail('');
    setFeedback({ type: 'ok', text: `Created ${uRole} account for ${uName}.` });
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await createAdminRoom({
      roomNumber: rNum,
      floor: rFloor,
      categoryId: rCat,
      hasBalcony: rBalcony,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not add room.' });
      return;
    }
    setRNum('');
    setFeedback({ type: 'ok', text: `Room ${rNum} added to hotel inventory.` });
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await createAdminService({
      name: sName,
      category: sCat,
      description: sDesc,
      schedule: 'Daily · 8:00 AM – 8:00 PM',
      priceETB: sPrice,
      complimentary: sPrice === 0,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not add service.' });
      return;
    }
    setSName('');
    setSDesc('');
    setSPrice(0);
    setFeedback({ type: 'ok', text: `Service "${sName}" published.` });
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await createAdminOffer({
      title: oTitle,
      code: oCode,
      discountPercent: oDiscount,
      validUntil: oValidUntil,
      categoryTag: 'Seasonal Package',
      description: `${oDiscount}% promotional discount on eligible Sumeya Hotel stays.`,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not add offer.' });
      return;
    }
    setOTitle('');
    setOCode('');
    setFeedback({ type: 'ok', text: `Promo code ${oCode.toUpperCase()} activated.` });
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await recordExpense({
      date: new Date().toISOString().slice(0, 10),
      category: expCat,
      description: expDesc,
      amountETB: expAmt,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to log expense.' });
      return;
    }
    setExpDesc('');
    setExpAmt(0);
    setFeedback({ type: 'ok', text: 'Operating expense recorded.' });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await saveSystemSettings(settingsDraft, cmsDraft);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to update settings.' });
      return;
    }
    setFeedback({ type: 'ok', text: 'Hotel settings and website content updated.' });
  };

  const handleExportFinanceCsv = () => {
    const header = 'Type,ReferenceOrCategory,Description,AmountETB,Date\n';
    const payRows = adminData.payments.map(
      (p) =>
        `"Income","${p.receiptNumber}","${p.guestName} (${p.method})",${p.amountETB},"${p.createdAt.slice(0, 10)}"`
    );
    const expRows = adminData.expenses.map(
      (e) => `"Expense","${e.category}","${e.description}",-${e.amountETB},"${e.date}"`
    );
    const blob = new Blob([header + [...payRows, ...expRows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `sumeya-financial-ledger.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      portalTitle="Hotel Executive Office"
      portalSubtitle="Hotel Operations & Governance"
      activeTab={tab}
      onSelectTab={(id) => {
        setFeedback(null);
        setConfirmDeleteId(null);
        setTab(id as typeof tab);
      }}
      navItems={[
        { id: 'overview', label: 'Hotel Overview', icon: <ShieldCheck className="w-4 h-4" /> },
        { id: 'users', label: 'Users & Staff Roles', icon: <Users className="w-4 h-4" /> },
        { id: 'rooms', label: 'Rooms & Categories', icon: <BedDouble className="w-4 h-4" /> },
        { id: 'services', label: 'Services & Offers', icon: <Sparkles className="w-4 h-4" /> },
        { id: 'finance', label: 'Bookings & Financials', icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: 'audit', label: 'Reviews & Audit Logs', icon: <Activity className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings & Permissions', icon: <Settings className="w-4 h-4" /> },
      ]}
    >
      <div className="space-y-6">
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

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Registered Accounts</p>
                <p className="text-3xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {adminData.users.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Total Rooms / Occupancy</p>
                <p className="text-3xl font-mono font-bold text-[#C59B27] mt-1 tabular-nums">
                  {rooms.length} · {occupancyRate}%
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Gross Revenue Collected</p>
                <p className="text-3xl font-mono font-bold text-emerald-700 mt-1 tabular-nums">
                  {formatBirr(totalRevenue)}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Net Operating Position</p>
                <p className="text-3xl font-mono font-bold text-[#0F3D3E] mt-1 tabular-nums">
                  {formatBirr(netPosition)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E] mb-1">
                  Executive Financial Balance
                </h2>
                <p className="text-xs text-slate-500 mb-4">Revenue vs logged expenses (ETB)</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financeChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: number) => formatBirr(v)} />
                      <Bar dataKey="amount" fill="#0F3D3E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Recent Hotel Activity
                </h2>
                <div className="divide-y divide-slate-100 text-xs max-h-60 overflow-y-auto">
                  {adminData.activityLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="py-2.5">
                      <p className="font-semibold text-[#0F3D3E]">
                        {log.action} · {log.actorName} ({log.actorRole})
                      </p>
                      <p className="text-slate-600">{log.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USERS & STAFF ROLES */}
        {tab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 h-fit">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E] mb-4">
                Create Staff or Guest Account
              </h2>
              <form onSubmit={handleCreateUser} className="space-y-3">
                <input
                  type="text"
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="email"
                  required
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="tel"
                  required
                  value={uPhone}
                  onChange={(e) => setUPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={uRole}
                    onChange={(e) => setURole(e.target.value as UserRole)}
                    className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="guest">Guest</option>
                    <option value="cashier">Cashier</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                  <input
                    type="text"
                    value={uDept}
                    onChange={(e) => setUDept(e.target.value)}
                    placeholder="Department"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={uPass}
                  onChange={(e) => setUPass(e.target.value)}
                  placeholder="Temporary Password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  All Users & Staff Accounts ({adminData.users.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminData.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0F3D3E]">{u.name}</p>
                          <p className="text-slate-500">
                            {u.email} · {u.phone}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            onChange={(e) =>
                              void updateAdminUser(u.id, { role: e.target.value as UserRole })
                            }
                            className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs capitalize"
                          >
                            <option value="guest">guest</option>
                            <option value="cashier">cashier</option>
                            <option value="manager">manager</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => void updateAdminUser(u.id, { active: !u.active })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              u.active
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {u.active ? 'Active' : 'Suspended'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {confirmDeleteId === u.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await deleteAdminUser(u.id);
                                  setConfirmDeleteId(null);
                                  if (!res.ok) {
                                    setFeedback({
                                      type: 'err',
                                      text: res.error || 'Delete denied.',
                                    });
                                  }
                                }}
                                className="px-2 py-1 rounded bg-red-700 text-white text-[11px] font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded border border-slate-300 text-[11px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete ${u.name}`}
                              onClick={() => setConfirmDeleteId(u.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ROOMS & CATEGORIES */}
        {tab === 'rooms' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Room Categories & Nightly Rates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <p className="font-serif font-bold text-base text-[#0F3D3E]">{cat.name}</p>
                    <p className="text-xs text-slate-500">
                      Max {cat.maxGuests} guest(s) · {cat.sizeSqm} sqm
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={rateDrafts[cat.id] ?? cat.baseRateETB}
                        onChange={(e) =>
                          setRateDrafts((prev) => ({
                            ...prev,
                            [cat.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono text-xs tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const rate = rateDrafts[cat.id] ?? cat.baseRateETB;
                          const res = await updateRoomCategory(cat.id, { baseRateETB: rate });
                          if (res.ok) {
                            setFeedback({
                              type: 'ok',
                              text: `Updated ${cat.name} nightly rate to ${formatBirr(rate)}.`,
                            });
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold shrink-0"
                      >
                        Update Rate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Physical Room Units ({rooms.length})
                </h2>
                <form onSubmit={handleCreateRoom} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    required
                    value={rNum}
                    onChange={(e) => setRNum(e.target.value)}
                    placeholder="Room # (e.g. 305)"
                    className="w-32 px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={rFloor}
                    onChange={(e) => setRFloor(Number(e.target.value))}
                    className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <select
                    value={rCat}
                    onChange={(e) => setRCat(e.target.value as RoomCategoryId)}
                    className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={rBalcony}
                      onChange={(e) => setRBalcony(e.target.checked)}
                    />
                    Balcony
                  </label>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                  >
                    + Add Room
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
                {rooms.map((rm) => (
                  <div
                    key={rm.id}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-mono font-bold text-[#0F3D3E]">Room {rm.roomNumber}</p>
                      <p className="text-slate-500 capitalize">
                        Fl {rm.floor} · {rm.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove Room ${rm.roomNumber}`}
                      onClick={async () => {
                        const res = await deleteAdminRoom(rm.id);
                        if (!res.ok) {
                          setFeedback({ type: 'err', text: res.error || 'Delete denied.' });
                        } else {
                          setFeedback({ type: 'ok', text: `Room ${rm.roomNumber} removed.` });
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SERVICES & OFFERS */}
        {tab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Hotel Services & Facilities ({services.length})
              </h2>
              <form onSubmit={handleCreateService} className="space-y-2.5 bg-[#FAF8F5] p-4 rounded-xl">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder="Service Name"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <select
                    value={sCat}
                    onChange={(e) => setSCat(e.target.value as HotelService['category'])}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {['Dining', 'Leisure', 'Business', 'Wellness', 'Connectivity', 'Transport'].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={sDesc}
                  onChange={(e) => setSDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={sPrice}
                    onChange={(e) => setSPrice(Number(e.target.value))}
                    placeholder="Fee ETB (0 = complimentary)"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold"
                  >
                    Add Service
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                {services.map((srv) => (
                  <div key={srv.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#0F3D3E]">{srv.name}</p>
                      <p className="text-slate-500">
                        {srv.category} · {srv.complimentary ? 'Complimentary' : formatBirr(srv.priceETB)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleAdminService(srv.id, !srv.active)}
                        className="px-2 py-1 rounded border border-slate-200 text-[11px]"
                      >
                        {srv.active ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${srv.name}`}
                        onClick={() => void deleteAdminService(srv.id)}
                        className="text-slate-400 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Promotional Packages & Promo Codes
              </h2>
              <form onSubmit={handleCreateOffer} className="space-y-2.5 bg-[#FAF8F5] p-4 rounded-xl">
                <input
                  type="text"
                  required
                  value={oTitle}
                  onChange={(e) => setOTitle(e.target.value)}
                  placeholder="Package Title"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={oCode}
                    onChange={(e) => setOCode(e.target.value.toUpperCase())}
                    placeholder="CODE"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono uppercase bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={oDiscount}
                    onChange={(e) => setODiscount(Number(e.target.value))}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="date"
                    required
                    value={oValidUntil}
                    onChange={(e) => setOValidUntil(e.target.value)}
                    className="px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#C59B27] text-white text-xs font-semibold"
                >
                  Publish Promo Offer
                </button>
              </form>

              <div className="divide-y divide-slate-100 text-xs">
                {offers.map((off) => (
                  <div key={off.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#0F3D3E]">
                        {off.title} · <span className="font-mono text-[#C59B27]">{off.code}</span>
                      </p>
                      <p className="text-slate-500">
                        {off.discountPercent}% off · Valid until {off.validUntil}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleAdminOffer(off.id, !off.active)}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        off.active
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {off.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: BOOKINGS & FINANCIAL LEDGER */}
        {tab === 'finance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                  Financial Ledger & Operating Expenses
                </h2>
                <p className="text-xs text-slate-500">
                  Income {formatBirr(totalRevenue)} · Expenses {formatBirr(totalExpenses)} · Net{' '}
                  {formatBirr(netPosition)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportFinanceCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Ledger CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleRecordExpense}
                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 h-fit"
              >
                <h3 className="font-serif font-bold text-base text-[#0F3D3E]">
                  Record Operating Expense
                </h3>
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value as HotelExpense['category'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  {[
                    'Utilities',
                    'Housekeeping Supplies',
                    'Kitchen & F&B',
                    'Staff Payroll',
                    'Maintenance',
                    'Marketing',
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Expense description..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={expAmt || ''}
                  onChange={(e) => setExpAmt(Number(e.target.value))}
                  placeholder="Amount (ETB)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                >
                  Log Expense
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-serif font-bold text-base text-[#0F3D3E] mb-3">
                  Master Reservations Ledger ({adminData.bookings.length})
                </h3>
                <div className="overflow-x-auto max-h-80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF8F5] text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Ref</th>
                        <th className="py-2.5 px-3">Guest</th>
                        <th className="py-2.5 px-3">Room</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                        <th className="py-2.5 px-3 text-right">Paid</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {adminData.bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="py-2.5 px-3 font-mono font-bold">{b.reference}</td>
                          <td className="py-2.5 px-3">{b.guestName}</td>
                          <td className="py-2.5 px-3">{b.roomNumber}</td>
                          <td className="py-2.5 px-3 uppercase font-semibold">{b.status}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {formatBirr(b.totalAmountETB)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700">
                            {formatBirr(b.paidAmountETB)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: REVIEWS & SYSTEM ACTIVITY LOGS */}
        {tab === 'audit' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Hotel Activity Log ({adminData.activityLogs.length})
              </h2>
              <div className="divide-y divide-slate-100 text-xs max-h-[460px] overflow-y-auto">
                {adminData.activityLogs.map((log) => (
                  <div key={log.id} className="py-3 space-y-0.5">
                    <div className="flex justify-between">
                      <span className="font-mono font-bold text-[#0F3D3E]">{log.action}</span>
                      <span className="font-mono text-slate-400">
                        {log.createdAt.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>
                    <p className="text-slate-700">{log.details}</p>
                    <p className="text-slate-400">
                      Actor: {log.actorName} ({log.actorRole})
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Customer Feedback Moderation
              </h2>
              <div className="space-y-3 max-h-[460px] overflow-y-auto">
                {adminData.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-[#0F3D3E]">
                        {rev.guestName} · {rev.rating}/5 ★
                      </span>
                      <select
                        value={rev.status}
                        onChange={(e) =>
                          void moderateReview(rev.id, e.target.value as typeof rev.status)
                        }
                        className="px-2 py-1 rounded border border-slate-300 bg-white"
                      >
                        <option value="published">Published</option>
                        <option value="pending">Pending</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    </div>
                    <p className="font-semibold">{rev.title}</p>
                    <p className="text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SETTINGS, CMS & ROLE MATRIX */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Hotel Policies, Tax Rates & Website Content
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hotel Name</label>
                  <input
                    type="text"
                    value={settingsDraft.hotelName}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, hotelName: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reception Phone
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.receptionPhone}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, receptionPhone: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">VAT Rate (%)</label>
                  <input
                    type="number"
                    value={settingsDraft.vatRatePercent}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, vatRatePercent: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Service Charge (%)
                  </label>
                  <input
                    type="number"
                    value={settingsDraft.serviceChargePercent}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        serviceChargePercent: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Home Hero Headline
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.heroTitle}
                    onChange={(e) => setCmsDraft((c) => ({ ...c, heroTitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Home Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={cmsDraft.heroSubtitle}
                    onChange={(e) =>
                      setCmsDraft((c) => ({ ...c, heroSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
              >
                Save Hotel Settings & Content
              </button>
            </form>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Role Access & Permissions Matrix
              </h2>
              <div className="space-y-3">
                {settings.rolePermissions.map((rp) => (
                  <div key={rp.role} className="rounded-xl bg-[#FAF8F5] p-3.5 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#0F3D3E]">{rp.label}</span>
                      <span className="font-mono uppercase text-[#C59B27]">{rp.role}</span>
                    </div>
                    <p className="text-slate-600">{rp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
