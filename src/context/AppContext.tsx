import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  ActivityLog,
  AppNotification,
  Booking,
  BookingChargeItem,
  ContactInquiry,
  GuestReview,
  HotelExpense,
  HotelService,
  HousekeepingTask,
  MaintenanceTicket,
  MenuItem,
  PaymentMethod,
  PaymentRecord,
  PromotionalOffer,
  PublicPage,
  RestaurantOrder,
  RoomCategory,
  RoomCategoryId,
  RoomStatus,
  RoomUnit,
  StaffPerformanceMetric,
  SupportedLanguage,
  SystemSettings,
  TourInquiry,
  UserProfile,
  UserRole,
  WebsiteCMSContent,
} from '../types/index.ts';
import {
  INITIAL_CATEGORIES,
  INITIAL_CMS,
  INITIAL_MENU,
  INITIAL_OFFERS,
  INITIAL_REVIEWS,
  INITIAL_ROOMS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from '../data/initialData.ts';
import { TRANSLATIONS } from '../translations/index.ts';
import type { TranslationPack } from '../translations/index.ts';

export interface SearchPrefill {
  checkIn: string;
  checkOut: string;
  guests: number;
  categoryId?: RoomCategoryId | 'all';
}

interface AppContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationPack;

  currentPage: PublicPage;
  setCurrentPage: (page: PublicPage) => void;
  viewMode: 'public' | 'dashboard';
  setViewMode: (mode: 'public' | 'dashboard') => void;

  currentUser: UserProfile | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerGuest: (payload: {
    name: string;
    email: string;
    phone: string;
    nationality: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;

  // Modals
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  bookingModalOpen: boolean;
  openBookingModal: (prefill?: Partial<SearchPrefill>) => void;
  closeBookingModal: () => void;
  bookingPrefill: SearchPrefill;
  setBookingPrefill: React.Dispatch<React.SetStateAction<SearchPrefill>>;
  lookupModalOpen: boolean;
  setLookupModalOpen: (open: boolean) => void;

  // Public bootstrap data
  categories: RoomCategory[];
  rooms: RoomUnit[];
  services: HotelService[];
  offers: PromotionalOffer[];
  reviews: GuestReview[];
  menu: MenuItem[];
  settings: SystemSettings;
  cms: WebsiteCMSContent;
  occupancyRate: number;
  refreshPublicBootstrap: () => Promise<void>;

  // Availability & Public Bookings
  checkAvailability: (
    checkIn: string,
    checkOut: string,
    guests: number
  ) => Promise<{
    ok: boolean;
    availability?: {
      category: RoomCategory;
      availableCount: number;
      availableRoomNumbers: string[];
      meetsCapacity: boolean;
      nights: number;
      estimatedTotalETB: number;
    }[];
    error?: string;
  }>;
  createBooking: (payload: {
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    nationality: string;
    categoryId: RoomCategoryId;
    checkInDate: string;
    checkOutDate: string;
    adults: number;
    children: number;
    specialRequests?: string;
    promoCode?: string;
    preferBalcony?: boolean;
  }) => Promise<{ ok: boolean; booking?: Booking; error?: string }>;
  lookupBooking: (
    reference: string,
    email: string
  ) => Promise<{ ok: boolean; booking?: Booking; error?: string }>;
  cancelBooking: (
    bookingId: string,
    reason?: string,
    guestEmail?: string
  ) => Promise<{ ok: boolean; error?: string }>;

  // Guest / Public forms
  submitReview: (payload: {
    rating: number;
    title: string;
    comment: string;
    roomCategoryName: string;
    guestLocation?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (payload: {
    name: string;
    phone: string;
    nationality: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  createRestaurantOrder: (payload: {
    guestName: string;
    roomNumber?: string;
    deliveryType: 'Room Service' | 'Restaurant Table';
    items: { itemId: string; quantity: number }[];
    notes?: string;
  }) => Promise<{ ok: boolean; order?: RestaurantOrder; error?: string }>;
  createTourInquiry: (payload: {
    guestName: string;
    phoneOrEmail: string;
    tourTitle: string;
    preferredDate: string;
    guestsCount: number;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  submitContactInquiry: (payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; error?: string }>;

  // Role-specific workspaces & notifications
  notifications: AppNotification[];
  markNotificationRead: (id: string) => Promise<void>;

  guestBookings: Booking[];
  guestPayments: PaymentRecord[];
  loadGuestPortalData: () => Promise<void>;

  cashierBookings: Booking[];
  cashierPayments: PaymentRecord[];
  loadCashierData: () => Promise<void>;
  addBookingCharge: (
    bookingId: string,
    payload: {
      description: string;
      category: BookingChargeItem['category'];
      quantity: number;
      unitPriceETB: number;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  applyBookingDiscount: (
    bookingId: string,
    discountETB: number
  ) => Promise<{ ok: boolean; error?: string }>;
  processPayment: (payload: {
    bookingId: string;
    amountETB: number;
    method: PaymentMethod;
    transactionRef?: string;
    notes?: string;
  }) => Promise<{ ok: boolean; payment?: PaymentRecord; error?: string }>;

  managerData: {
    bookings: Booking[];
    payments: PaymentRecord[];
    reviews: GuestReview[];
    housekeeping: HousekeepingTask[];
    maintenance: MaintenanceTicket[];
    restaurantOrders: RestaurantOrder[];
    tourInquiries: TourInquiry[];
    contactInquiries: ContactInquiry[];
    staffMetrics: StaffPerformanceMetric[];
    expenses: HotelExpense[];
  };
  loadManagerData: () => Promise<void>;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => Promise<{ ok: boolean; error?: string }>;
  updateRoomStatus: (roomId: string, status: RoomStatus, notes?: string) => Promise<{ ok: boolean; error?: string }>;
  createHousekeepingTask: (payload: {
    roomNumber: string;
    taskType: HousekeepingTask['taskType'];
    assignedStaff: string;
    priority: 'normal' | 'high';
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateHousekeepingStatus: (id: string, status: HousekeepingTask['status']) => Promise<void>;
  createMaintenanceTicket: (payload: {
    roomNumber: string;
    category: MaintenanceTicket['category'];
    description: string;
    priority: MaintenanceTicket['priority'];
  }) => Promise<{ ok: boolean; error?: string }>;
  updateMaintenanceStatus: (id: string, status: MaintenanceTicket['status']) => Promise<void>;
  updateOrderStatus: (id: string, status: RestaurantOrder['status']) => Promise<void>;
  updateTourStatus: (id: string, status: TourInquiry['status']) => Promise<void>;
  moderateReview: (id: string, status: GuestReview['status'], managerReply?: string) => Promise<void>;

  adminData: {
    users: UserProfile[];
    bookings: Booking[];
    payments: PaymentRecord[];
    reviews: GuestReview[];
    activityLogs: ActivityLog[];
    expenses: HotelExpense[];
    staffMetrics: StaffPerformanceMetric[];
    contactInquiries: ContactInquiry[];
  };
  loadAdminData: () => Promise<void>;
  createAdminUser: (payload: {
    name: string;
    email: string;
    phone: string;
    nationality: string;
    role: UserRole;
    department?: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateAdminUser: (
    id: string,
    payload: Partial<Pick<UserProfile, 'name' | 'phone' | 'role' | 'department' | 'active'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteAdminUser: (id: string) => Promise<{ ok: boolean; error?: string }>;
  updateRoomCategory: (
    id: RoomCategoryId,
    payload: Partial<Pick<RoomCategory, 'name' | 'tagline' | 'description' | 'baseRateETB' | 'maxGuests'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  createAdminRoom: (payload: {
    roomNumber: string;
    floor: number;
    categoryId: RoomCategoryId;
    hasBalcony: boolean;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteAdminRoom: (id: string) => Promise<{ ok: boolean; error?: string }>;
  createAdminService: (payload: {
    name: string;
    category: HotelService['category'];
    description: string;
    schedule: string;
    priceETB: number;
    complimentary: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  toggleAdminService: (id: string, active: boolean) => Promise<void>;
  deleteAdminService: (id: string) => Promise<void>;
  createAdminOffer: (payload: {
    title: string;
    code: string;
    discountPercent: number;
    validUntil: string;
    categoryTag: string;
    description: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  toggleAdminOffer: (id: string, active: boolean) => Promise<void>;
  recordExpense: (payload: {
    date: string;
    category: HotelExpense['category'];
    description: string;
    amountETB: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  saveSystemSettings: (settings: SystemSettings, cms: WebsiteCMSContent) => Promise<{ ok: boolean; error?: string }>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getDefaultDateOffset(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [currentPage, setCurrentPage] = useState<PublicPage>('home');
  const [viewMode, setViewMode] = useState<'public' | 'dashboard'>('public');

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const updateLanguage = useCallback((nextLanguage: SupportedLanguage) => {
    setLanguage(nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, []);

  // Strict security rule: Auth Bearer token stored in React/JS memory only (never localStorage)
  const tokenRef = useRef<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [lookupModalOpen, setLookupModalOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<SearchPrefill>({
    checkIn: getDefaultDateOffset(1),
    checkOut: getDefaultDateOffset(3),
    guests: 1,
    categoryId: 'all',
  });

  // Public state
  const [categories, setCategories] = useState<RoomCategory[]>(INITIAL_CATEGORIES);
  const [rooms, setRooms] = useState<RoomUnit[]>(INITIAL_ROOMS);
  const [services, setServices] = useState<HotelService[]>(INITIAL_SERVICES);
  const [offers, setOffers] = useState<PromotionalOffer[]>(INITIAL_OFFERS);
  const [reviews, setReviews] = useState<GuestReview[]>(INITIAL_REVIEWS);
  const [menu, setMenu] = useState<MenuItem[]>(INITIAL_MENU);
  const [settings, setSettings] = useState<SystemSettings>(INITIAL_SETTINGS);
  const [cms, setCms] = useState<WebsiteCMSContent>(INITIAL_CMS);
  const [occupancyRate, setOccupancyRate] = useState<number>(45);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [guestBookings, setGuestBookings] = useState<Booking[]>([]);
  const [guestPayments, setGuestPayments] = useState<PaymentRecord[]>([]);
  const [cashierBookings, setCashierBookings] = useState<Booking[]>([]);
  const [cashierPayments, setCashierPayments] = useState<PaymentRecord[]>([]);

  const [managerData, setManagerData] = useState<AppContextValue['managerData']>({
    bookings: [],
    payments: [],
    reviews: [],
    housekeeping: [],
    maintenance: [],
    restaurantOrders: [],
    tourInquiries: [],
    contactInquiries: [],
    staffMetrics: [],
    expenses: [],
  });

  const [adminData, setAdminData] = useState<AppContextValue['adminData']>({
    users: [],
    bookings: [],
    payments: [],
    reviews: [],
    activityLogs: [],
    expenses: [],
    staffMetrics: [],
    contactInquiries: [],
  });

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && options.body) {
      headers.set('Content-Type', 'application/json');
    }
    if (tokenRef.current) {
      headers.set('Authorization', `Bearer ${tokenRef.current}`);
    }
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  }, []);

  const refreshPublicBootstrap = useCallback(async () => {
    try {
      const { res, data } = await apiFetch('/api/public/bootstrap');
      if (res.ok && data) {
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.rooms)) setRooms(data.rooms);
        if (Array.isArray(data.services)) setServices(data.services);
        if (Array.isArray(data.offers)) setOffers(data.offers);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.menu)) setMenu(data.menu);
        if (data.settings) setSettings(data.settings);
        if (data.cms) setCms(data.cms);
        if (typeof data.occupancyRate === 'number') setOccupancyRate(data.occupancyRate);
      }
    } catch (err) {
      console.error('Bootstrap fetch error:', err);
    }
  }, [apiFetch]);

  useEffect(() => {
    void refreshPublicBootstrap();
  }, [refreshPublicBootstrap]);

  const loadNotifications = useCallback(async () => {
    if (!tokenRef.current) return;
    const { res, data } = await apiFetch('/api/notifications');
    if (res.ok && Array.isArray(data.notifications)) {
      setNotifications(data.notifications);
    }
  }, [apiFetch]);

  const loadGuestPortalData = useCallback(async () => {
    if (!tokenRef.current) return;
    const { res, data } = await apiFetch('/api/guest/bookings');
    if (res.ok) {
      setGuestBookings(data.bookings || []);
      setGuestPayments(data.payments || []);
    }
    await loadNotifications();
  }, [apiFetch, loadNotifications]);

  const loadCashierData = useCallback(async () => {
    if (!tokenRef.current) return;
    const { res, data } = await apiFetch('/api/cashier/overview');
    if (res.ok) {
      setCashierBookings(data.bookings || []);
      setCashierPayments(data.payments || []);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.services)) setServices(data.services);
      if (data.settings) setSettings(data.settings);
    }
    await loadNotifications();
  }, [apiFetch, loadNotifications]);

  const loadManagerData = useCallback(async () => {
    if (!tokenRef.current) return;
    const { res, data } = await apiFetch('/api/manager/overview');
    if (res.ok) {
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.rooms)) setRooms(data.rooms);
      if (typeof data.occupancyRate === 'number') setOccupancyRate(data.occupancyRate);
      setManagerData({
        bookings: data.bookings || [],
        payments: data.payments || [],
        reviews: data.reviews || [],
        housekeeping: data.housekeeping || [],
        maintenance: data.maintenance || [],
        restaurantOrders: data.restaurantOrders || [],
        tourInquiries: data.tourInquiries || [],
        contactInquiries: data.contactInquiries || [],
        staffMetrics: data.staffMetrics || [],
        expenses: data.expenses || [],
      });
    }
    await loadNotifications();
  }, [apiFetch, loadNotifications]);

  const loadAdminData = useCallback(async () => {
    if (!tokenRef.current) return;
    const { res, data } = await apiFetch('/api/admin/overview');
    if (res.ok) {
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.rooms)) setRooms(data.rooms);
      if (Array.isArray(data.services)) setServices(data.services);
      if (Array.isArray(data.offers)) setOffers(data.offers);
      if (data.settings) setSettings(data.settings);
      if (data.cms) setCms(data.cms);
      setAdminData({
        users: data.users || [],
        bookings: data.bookings || [],
        payments: data.payments || [],
        reviews: data.reviews || [],
        activityLogs: data.activityLogs || [],
        expenses: data.expenses || [],
        staffMetrics: data.staffMetrics || [],
        contactInquiries: data.contactInquiries || [],
      });
    }
    await loadNotifications();
  }, [apiFetch, loadNotifications]);

  const login = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      const { res, data } = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        return { ok: false, error: data.error || 'Sign in failed.' };
      }
      tokenRef.current = data.token;
      setCurrentUser(data.user);
      setAuthModalOpen(false);
      setViewMode('dashboard');
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const registerGuest = async (payload: {
    name: string;
    email: string;
    phone: string;
    nationality: string;
    password: string;
  }) => {
    setAuthLoading(true);
    try {
      const { res, data } = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: data.error || 'Registration failed.' };
      }
      tokenRef.current = data.token;
      setCurrentUser(data.user);
      setAuthModalOpen(false);
      setViewMode('dashboard');
      return { ok: true };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    if (tokenRef.current) {
      await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    }
    tokenRef.current = null;
    setCurrentUser(null);
    setNotifications([]);
    setGuestBookings([]);
    setCashierBookings([]);
    setViewMode('public');
    setCurrentPage('home');
  };

  const openBookingModal = (prefill?: Partial<SearchPrefill>) => {
    if (prefill) {
      setBookingPrefill((prev) => ({
        checkIn: prefill.checkIn || prev.checkIn,
        checkOut: prefill.checkOut || prev.checkOut,
        guests: prefill.guests || prev.guests,
        categoryId: prefill.categoryId || prev.categoryId,
      }));
    }
    setBookingModalOpen(true);
  };

  const closeBookingModal = () => setBookingModalOpen(false);

  const checkAvailability = async (checkIn: string, checkOut: string, guests: number) => {
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    });
    const { res, data } = await apiFetch(`/api/rooms/availability?${params.toString()}`);
    if (!res.ok) return { ok: false, error: data.error || 'Unable to check availability.' };
    return { ok: true, availability: data.availability };
  };

  const createBooking: AppContextValue['createBooking'] = async (payload) => {
    const { res, data } = await apiFetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Could not complete reservation.' };
    await refreshPublicBootstrap();
    if (currentUser?.role === 'guest') await loadGuestPortalData();
    return { ok: true, booking: data.booking };
  };

  const lookupBooking = async (reference: string, email: string) => {
    const params = new URLSearchParams({ reference, email });
    const { res, data } = await apiFetch(`/api/bookings/lookup?${params.toString()}`);
    if (!res.ok) return { ok: false, error: data.error || 'Booking not found.' };
    return { ok: true, booking: data.booking };
  };

  const cancelBooking = async (bookingId: string, reason?: string, guestEmail?: string) => {
    const { res, data } = await apiFetch(`/api/bookings/${bookingId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason, guestEmail }),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Cancellation failed.' };
    await refreshPublicBootstrap();
    if (currentUser?.role === 'guest') await loadGuestPortalData();
    if (currentUser?.role === 'manager' || currentUser?.role === 'admin') {
      await loadManagerData();
    }
    return { ok: true };
  };

  const submitReview: AppContextValue['submitReview'] = async (payload) => {
    const { res, data } = await apiFetch('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Could not submit review.' };
    await refreshPublicBootstrap();
    return { ok: true };
  };

  const updateProfile: AppContextValue['updateProfile'] = async (payload) => {
    const { res, data } = await apiFetch('/api/guest/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Profile update failed.' };
    setCurrentUser(data.user);
    return { ok: true };
  };

  const createRestaurantOrder: AppContextValue['createRestaurantOrder'] = async (payload) => {
    const { res, data } = await apiFetch('/api/restaurant/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Order failed.' };
    return { ok: true, order: data.order };
  };

  const createTourInquiry: AppContextValue['createTourInquiry'] = async (payload) => {
    const { res, data } = await apiFetch('/api/tours', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Tour inquiry failed.' };
    return { ok: true };
  };

  const submitContactInquiry: AppContextValue['submitContactInquiry'] = async (payload) => {
    const { res, data } = await apiFetch('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Contact inquiry failed.' };
    return { ok: true };
  };

  const markNotificationRead = async (id: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
    await loadNotifications();
  };

  // Cashier mutations
  const addBookingCharge: AppContextValue['addBookingCharge'] = async (bookingId, payload) => {
    const { res, data } = await apiFetch(`/api/cashier/bookings/${bookingId}/charges`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to add charge.' };
    await loadCashierData();
    return { ok: true };
  };

  const applyBookingDiscount = async (bookingId: string, discountETB: number) => {
    const { res, data } = await apiFetch(`/api/cashier/bookings/${bookingId}/discount`, {
      method: 'POST',
      body: JSON.stringify({ discountETB }),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to apply discount.' };
    await loadCashierData();
    return { ok: true };
  };

  const processPayment: AppContextValue['processPayment'] = async (payload) => {
    const { res, data } = await apiFetch('/api/cashier/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Payment recording failed.' };
    await loadCashierData();
    return { ok: true, payment: data.payment };
  };

  // Manager mutations
  const updateBookingStatus = async (bookingId: string, status: Booking['status']) => {
    const { res, data } = await apiFetch(`/api/manager/bookings/${bookingId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Status update failed.' };
    await refreshPublicBootstrap();
    if (currentUser?.role === 'cashier') await loadCashierData();
    else await loadManagerData();
    return { ok: true };
  };

  const updateRoomStatus = async (roomId: string, status: RoomStatus, notes?: string) => {
    const { res, data } = await apiFetch(`/api/manager/rooms/${roomId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Room status update failed.' };
    await loadManagerData();
    return { ok: true };
  };

  const createHousekeepingTask: AppContextValue['createHousekeepingTask'] = async (payload) => {
    const { res, data } = await apiFetch('/api/manager/housekeeping', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to create task.' };
    await loadManagerData();
    return { ok: true };
  };

  const updateHousekeepingStatus = async (id: string, status: HousekeepingTask['status']) => {
    await apiFetch(`/api/manager/housekeeping/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadManagerData();
  };

  const createMaintenanceTicket: AppContextValue['createMaintenanceTicket'] = async (payload) => {
    const { res, data } = await apiFetch('/api/manager/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to create ticket.' };
    await loadManagerData();
    return { ok: true };
  };

  const updateMaintenanceStatus = async (id: string, status: MaintenanceTicket['status']) => {
    await apiFetch(`/api/manager/maintenance/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadManagerData();
  };

  const updateOrderStatus = async (id: string, status: RestaurantOrder['status']) => {
    await apiFetch(`/api/manager/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadManagerData();
  };

  const updateTourStatus = async (id: string, status: TourInquiry['status']) => {
    await apiFetch(`/api/manager/tours/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadManagerData();
  };

  const moderateReview = async (
    id: string,
    status: GuestReview['status'],
    managerReply?: string
  ) => {
    await apiFetch(`/api/manager/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, managerReply }),
    });
    await refreshPublicBootstrap();
    if (currentUser?.role === 'admin') await loadAdminData();
    else await loadManagerData();
  };

  // Admin mutations
  const createAdminUser: AppContextValue['createAdminUser'] = async (payload) => {
    const { res, data } = await apiFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to create user.' };
    await loadAdminData();
    return { ok: true };
  };

  const updateAdminUser: AppContextValue['updateAdminUser'] = async (id, payload) => {
    const { res, data } = await apiFetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to update user.' };
    await loadAdminData();
    return { ok: true };
  };

  const deleteAdminUser = async (id: string) => {
    const { res, data } = await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to delete user.' };
    await loadAdminData();
    return { ok: true };
  };

  const updateRoomCategory: AppContextValue['updateRoomCategory'] = async (id, payload) => {
    const { res, data } = await apiFetch(`/api/admin/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to update room category.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  const createAdminRoom: AppContextValue['createAdminRoom'] = async (payload) => {
    const { res, data } = await apiFetch('/api/admin/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to add room.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  const deleteAdminRoom = async (id: string) => {
    const { res, data } = await apiFetch(`/api/admin/rooms/${id}`, { method: 'DELETE' });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to delete room.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  const createAdminService: AppContextValue['createAdminService'] = async (payload) => {
    const { res, data } = await apiFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to create service.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  const toggleAdminService = async (id: string, active: boolean) => {
    await apiFetch(`/api/admin/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
    await refreshPublicBootstrap();
    await loadAdminData();
  };

  const deleteAdminService = async (id: string) => {
    await apiFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    await refreshPublicBootstrap();
    await loadAdminData();
  };

  const createAdminOffer: AppContextValue['createAdminOffer'] = async (payload) => {
    const { res, data } = await apiFetch('/api/admin/offers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to create offer.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  const toggleAdminOffer = async (id: string, active: boolean) => {
    await apiFetch(`/api/admin/offers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
    await refreshPublicBootstrap();
    await loadAdminData();
  };

  const recordExpense: AppContextValue['recordExpense'] = async (payload) => {
    const { res, data } = await apiFetch('/api/admin/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to record expense.' };
    await loadAdminData();
    return { ok: true };
  };

  const saveSystemSettings = async (nextSettings: SystemSettings, nextCms: WebsiteCMSContent) => {
    const { res, data } = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings: nextSettings, cms: nextCms }),
    });
    if (!res.ok) return { ok: false, error: data.error || 'Failed to save settings.' };
    await refreshPublicBootstrap();
    await loadAdminData();
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage: updateLanguage,
        t: TRANSLATIONS[language],
        currentPage,
        setCurrentPage,
        viewMode,
        setViewMode,
        currentUser,
        authLoading,
        login,
        registerGuest,
        logout,
        authModalOpen,
        setAuthModalOpen,
        bookingModalOpen,
        openBookingModal,
        closeBookingModal,
        bookingPrefill,
        setBookingPrefill,
        lookupModalOpen,
        setLookupModalOpen,
        categories,
        rooms,
        services,
        offers,
        reviews,
        menu,
        settings,
        cms,
        occupancyRate,
        refreshPublicBootstrap,
        checkAvailability,
        createBooking,
        lookupBooking,
        cancelBooking,
        submitReview,
        updateProfile,
        createRestaurantOrder,
        createTourInquiry,
        submitContactInquiry,
        notifications,
        markNotificationRead,
        guestBookings,
        guestPayments,
        loadGuestPortalData,
        cashierBookings,
        cashierPayments,
        loadCashierData,
        addBookingCharge,
        applyBookingDiscount,
        processPayment,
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
