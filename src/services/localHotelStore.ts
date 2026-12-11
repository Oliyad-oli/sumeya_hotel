import type {
  Booking,
  ContactInquiry,
  DatabaseState,
  HotelExpense,
  HotelService,
  HousekeepingTask,
  MaintenanceTicket,
  PromotionalOffer,
  RestaurantOrder,
  RoomUnit,
  RoomCategoryId,
  UserProfile,
  UserRole,
} from '../types/index.ts';
import {
  INITIAL_BOOKINGS,
  INITIAL_CATEGORIES,
  INITIAL_CMS,
  INITIAL_CONTACTS,
  INITIAL_EXPENSES,
  INITIAL_HOUSEKEEPING,
  INITIAL_LOGS,
  INITIAL_MAINTENANCE,
  INITIAL_MENU,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_PAYMENTS,
  INITIAL_RESTAURANT_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_ROOMS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_STAFF_METRICS,
  INITIAL_TOURS,
} from '../data/initialData.ts';
import {
  calculateBookingPricing,
  calculateNights,
  calculateOccupancyRate,
  findAvailableRoomForDates,
  generateBookingReference,
  isRoomAvailableForDates,
  isValidDateRange,
} from '../utils/bookingMath.ts';

const DATABASE_KEY = 'sumeya-hms.local.v1';
const SESSION_KEY = 'sumeya-hms.session.v1';
const DEMO_PASSWORD = 'Sumeya@2026';

type StoredUser = UserProfile & { password: string };
type LocalDatabase = Omit<DatabaseState, 'users'> & { users: StoredUser[] };

const demoUsers: StoredUser[] = [
  {
    id: 'usr-admin-1',
    name: 'Dawit Alemayehu',
    email: 'admin@sumeyahotel.et',
    phone: '+251 91 103 8120',
    nationality: 'Ethiopia',
    role: 'admin',
    department: 'Executive Management',
    active: true,
    loyaltyPoints: 0,
    createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr-manager-1',
    name: 'Yonas Kebede',
    email: 'manager@sumeyahotel.et',
    phone: '+251 93 340 4668',
    nationality: 'Ethiopia',
    role: 'manager',
    department: 'Hotel Operations',
    active: true,
    loyaltyPoints: 0,
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr-cashier-1',
    name: 'Sara Mohammed',
    email: 'cashier@sumeyahotel.et',
    phone: '+251 91 445 0012',
    nationality: 'Ethiopia',
    role: 'cashier',
    department: 'Front Desk & Billing',
    active: true,
    loyaltyPoints: 0,
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr-guest-1',
    name: 'Abebe Bikila',
    email: 'guest@sumeyahotel.et',
    phone: '+251 91 234 5678',
    nationality: 'Ethiopia',
    role: 'guest',
    active: true,
    loyaltyPoints: 1450,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    password: DEMO_PASSWORD,
  },
];

function createSeedDatabase(): LocalDatabase {
  return {
    categories: structuredClone(INITIAL_CATEGORIES),
    rooms: structuredClone(INITIAL_ROOMS),
    users: structuredClone(demoUsers),
    bookings: structuredClone(INITIAL_BOOKINGS),
    payments: structuredClone(INITIAL_PAYMENTS),
    services: structuredClone(INITIAL_SERVICES),
    offers: structuredClone(INITIAL_OFFERS),
    reviews: structuredClone(INITIAL_REVIEWS),
    activityLogs: structuredClone(INITIAL_LOGS),
    settings: structuredClone(INITIAL_SETTINGS),
    cms: structuredClone(INITIAL_CMS),
    housekeeping: structuredClone(INITIAL_HOUSEKEEPING),
    maintenance: structuredClone(INITIAL_MAINTENANCE),
    menu: structuredClone(INITIAL_MENU),
    restaurantOrders: structuredClone(INITIAL_RESTAURANT_ORDERS),
    tourInquiries: structuredClone(INITIAL_TOURS),
    contactInquiries: structuredClone(INITIAL_CONTACTS),
    expenses: structuredClone(INITIAL_EXPENSES),
    staffMetrics: structuredClone(INITIAL_STAFF_METRICS),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
  };
}

function readDatabase(): LocalDatabase {
  const saved = localStorage.getItem(DATABASE_KEY);
  if (!saved) {
    const seed = createSeedDatabase();
    writeDatabase(seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(saved) as LocalDatabase;
    if (Array.isArray(parsed.rooms) && Array.isArray(parsed.bookings) && Array.isArray(parsed.users)) {
      return parsed;
    }
  } catch (error) {
    console.error('Unable to read the saved hotel data. Restoring demo data.', error);
  }
  const seed = createSeedDatabase();
  writeDatabase(seed);
  return seed;
}

function writeDatabase(db: LocalDatabase): void {
  localStorage.setItem(DATABASE_KEY, JSON.stringify(db));
}

function publicUser(user: StoredUser): UserProfile {
  const { password: _password, ...profile } = user;
  return profile;
}

export function getStoredSession(): { token: string; user: UserProfile } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as { token: string; userId: string };
    const user = readDatabase().users.find((candidate) => candidate.id === session.userId && candidate.active);
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return { token: session.token, user: publicUser(user) };
  } catch (error) {
    console.error('Unable to restore the saved sign-in session.', error);
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

type LocalResponse = { ok: boolean; status: number };
type LocalResult = { res: LocalResponse; data: Record<string, any> };

function response(data: Record<string, any> = {}, status = 200): LocalResult {
  return { res: { ok: status >= 200 && status < 300, status }, data };
}

function activeUser(token: string | null, db: LocalDatabase): StoredUser | undefined {
  if (!token) return undefined;
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as { token?: string; userId?: string } | null;
    if (session?.token !== token || !session.userId) return undefined;
    return db.users.find((user) => user.id === session.userId && user.active);
  } catch {
    return undefined;
  }
}

function overviewData(db: LocalDatabase) {
  const occupancyRate = calculateOccupancyRate(db.rooms);
  return {
    categories: db.categories,
    rooms: db.rooms,
    services: db.services,
    offers: db.offers,
    settings: db.settings,
    cms: db.cms,
    occupancyRate,
    bookings: db.bookings,
    payments: db.payments,
    reviews: db.reviews,
    housekeeping: db.housekeeping,
    maintenance: db.maintenance,
    restaurantOrders: db.restaurantOrders,
    tourInquiries: db.tourInquiries,
    contactInquiries: db.contactInquiries,
    staffMetrics: db.staffMetrics,
    expenses: db.expenses,
    activityLogs: db.activityLogs,
    users: db.users.map(publicUser),
  };
}

function createReference(db: LocalDatabase): string {
  return generateBookingReference(db.bookings.length);
}

function updateBookingTotals(booking: Booking): void {
  const additions = booking.additionalCharges.reduce((sum, item) => sum + item.totalETB, 0);
  booking.extraChargesTotalETB = additions;
  booking.totalAmountETB = Math.max(0, booking.roomSubtotalETB + additions - booking.discountETB + booking.taxETB + booking.serviceChargeETB);
  booking.balanceDueETB = Math.max(0, booking.totalAmountETB - booking.paidAmountETB);
  booking.paymentStatus = booking.paidAmountETB <= 0
    ? 'unpaid'
    : booking.balanceDueETB <= 0
      ? 'paid'
      : 'partial';
  booking.updatedAt = new Date().toISOString();
}

export async function localApiFetch(
  url: string,
  options: RequestInit,
  token: string | null
): Promise<LocalResult> {
  const parsedUrl = new URL(url, window.location.origin);
  const path = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) as Record<string, any> : {};
  const db = readDatabase();
  const user = activeUser(token, db);
  const now = new Date().toISOString();

  if (path === '/api/public/bootstrap' && method === 'GET') {
    return response({
      categories: db.categories,
      rooms: db.rooms,
      services: db.services.filter((item) => item.active),
      offers: db.offers.filter((item) => item.active),
      reviews: db.reviews.filter((item) => item.status === 'published'),
      menu: db.menu.filter((item) => item.available),
      settings: db.settings,
      cms: db.cms,
      occupancyRate: overviewData(db).occupancyRate,
    });
  }

  if (path === '/api/rooms/availability' && method === 'GET') {
    const checkIn = parsedUrl.searchParams.get('checkIn') || '';
    const checkOut = parsedUrl.searchParams.get('checkOut') || '';
    const guests = Math.max(1, Number(parsedUrl.searchParams.get('guests') || 1));
    if (!isValidDateRange(checkIn, checkOut)) {
      return response({ error: 'Please select valid check-in and check-out dates.' }, 400);
    }
    const nights = calculateNights(checkIn, checkOut);
    const availability = db.categories.map((category) => {
      const availableRooms = db.rooms.filter((room) =>
        room.categoryId === category.id &&
        room.status !== 'cleaning' &&
        isRoomAvailableForDates(room, db.bookings, checkIn, checkOut)
      );
      const pricing = calculateBookingPricing({
        roomRateETB: category.baseRateETB,
        nights,
        additionalCharges: [],
        discountETB: 0,
        vatRatePercent: db.settings.vatRatePercent,
        serviceChargePercent: db.settings.serviceChargePercent,
        paidAmountETB: 0,
      });
      return {
        category,
        availableCount: availableRooms.length,
        availableRoomNumbers: availableRooms.map((room) => room.roomNumber),
        meetsCapacity: category.maxGuests >= guests,
        nights,
        estimatedTotalETB: pricing.totalAmountETB,
      };
    });
    return response({ checkIn, checkOut, guests, nights, availability });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const found = db.users.find((candidate) =>
      candidate.email.toLowerCase() === String(body.email || '').trim().toLowerCase()
    );
    if (!found || found.password !== String(body.password || '')) {
      return response({ error: 'Invalid email or password.' }, 401);
    }
    if (!found.active) return response({ error: 'Account is currently suspended.' }, 403);
    found.lastLoginAt = now;
    const sessionToken = `local-${crypto.randomUUID()}`;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token: sessionToken, userId: found.id }));
    writeDatabase(db);
    return response({ token: sessionToken, user: publicUser(found) });
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    if (!name || !email || !phone || password.length < 6) {
      return response({ error: 'Name, valid email, phone number, and a password of at least 6 characters are required.' }, 400);
    }
    if (db.users.some((candidate) => candidate.email.toLowerCase() === email)) {
      return response({ error: 'An account with this email already exists.' }, 409);
    }
    const created: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      phone,
      nationality: String(body.nationality || 'Ethiopia'),
      role: 'guest',
      active: true,
      loyaltyPoints: 250,
      createdAt: now,
      lastLoginAt: now,
      password,
    };
    db.users.push(created);
    const sessionToken = `local-${crypto.randomUUID()}`;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token: sessionToken, userId: created.id }));
    writeDatabase(db);
    return response({ token: sessionToken, user: publicUser(created) }, 201);
  }

  if (path === '/api/auth/me' && method === 'GET') {
    return user ? response({ user: publicUser(user) }) : response({ error: 'Sign in required.' }, 401);
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    localStorage.removeItem(SESSION_KEY);
    return response({ success: true });
  }

  if (path === '/api/bookings' && method === 'POST') {
    const guestName = String(body.guestName || user?.name || '').trim();
    const guestEmail = String(body.guestEmail || user?.email || '').trim().toLowerCase();
    const guestPhone = String(body.guestPhone || user?.phone || '').trim();
    const nationality = String(body.nationality || user?.nationality || 'Ethiopia').trim();
    const categoryId = String(body.categoryId || '') as RoomCategoryId;
    const checkInDate = String(body.checkInDate || '');
    const checkOutDate = String(body.checkOutDate || '');
    const category = db.categories.find((item) => item.id === categoryId);
    if (!guestName || !guestEmail || !guestPhone || !category) {
      return response({ error: 'Guest name, email, phone, and a valid room category are required.' }, 400);
    }
    if (!isValidDateRange(checkInDate, checkOutDate)) {
      return response({ error: 'Check-out date must be at least 1 night after check-in date.' }, 400);
    }
    const availableRoom = findAvailableRoomForDates(
      db.rooms.filter((room) => room.status !== 'cleaning'),
      db.bookings,
      categoryId,
      checkInDate,
      checkOutDate,
      Boolean(body.preferBalcony)
    );
    if (!availableRoom) return response({ error: `No ${category.name} rooms are available for those dates.` }, 409);

    const nights = calculateNights(checkInDate, checkOutDate);
    const offer = db.offers.find((item) => item.active && item.code.toUpperCase() === String(body.promoCode || '').toUpperCase());
    const discountETB = offer ? Math.round(category.baseRateETB * nights * offer.discountPercent / 100) : 0;
    const pricing = calculateBookingPricing({
      roomRateETB: category.baseRateETB,
      nights,
      additionalCharges: [],
      discountETB,
      vatRatePercent: db.settings.vatRatePercent,
      serviceChargePercent: db.settings.serviceChargePercent,
      paidAmountETB: 0,
    });
    const booking: Booking = {
      id: `bkg-${crypto.randomUUID()}`,
      reference: createReference(db),
      userId: user?.id,
      guestName,
      guestEmail,
      guestPhone,
      nationality,
      categoryId,
      roomId: availableRoom.id,
      roomNumber: availableRoom.roomNumber,
      checkInDate,
      checkOutDate,
      nights,
      adults: Math.max(1, Number(body.adults || 1)),
      children: Math.max(0, Number(body.children || 0)),
      specialRequests: String(body.specialRequests || ''),
      promoCode: offer?.code,
      roomRateETB: category.baseRateETB,
      roomSubtotalETB: pricing.roomSubtotalETB,
      additionalCharges: [],
      extraChargesTotalETB: 0,
      discountETB,
      taxETB: pricing.taxETB,
      serviceChargeETB: pricing.serviceChargeETB,
      totalAmountETB: pricing.totalAmountETB,
      paidAmountETB: 0,
      balanceDueETB: pricing.balanceDueETB,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      createdAt: now,
      updatedAt: now,
    };
    db.bookings.unshift(booking);
    db.notifications.unshift({
      id: `ntf-${crypto.randomUUID()}`,
      targetRoles: ['cashier', 'manager', 'admin'],
      title: `New Reservation: ${booking.reference}`,
      message: `${guestName} booked Room ${booking.roomNumber} (${checkInDate} → ${checkOutDate}).`,
      category: 'booking',
      readByUserIds: [],
      createdAt: now,
    });
    writeDatabase(db);
    return response({ booking }, 201);
  }

  if (path === '/api/bookings/lookup' && method === 'GET') {
    const reference = (parsedUrl.searchParams.get('reference') || '').toUpperCase();
    const email = (parsedUrl.searchParams.get('email') || '').toLowerCase();
    const booking = db.bookings.find((item) => item.reference.toUpperCase() === reference && item.guestEmail.toLowerCase() === email);
    return booking ? response({ booking }) : response({ error: 'No reservation matched that reference and email.' }, 404);
  }
  if (path === '/api/guest/bookings' && method === 'GET') {
    if (!user) return response({ error: 'Sign in required.' }, 401);
    const bookings = db.bookings.filter((item) => item.userId === user.id || item.guestEmail.toLowerCase() === user.email.toLowerCase());
    return response({ bookings, payments: db.payments.filter((payment) => bookings.some((item) => item.id === payment.bookingId)) });
  }

  const cancelMatch = path.match(/^\/api\/bookings\/([^/]+)\/cancel$/);
  if (cancelMatch && method === 'POST') {
    const booking = db.bookings.find((item) => item.id === cancelMatch[1]);
    if (!booking) return response({ error: 'Reservation not found.' }, 404);
    const ownsBooking = user && (user.id === booking.userId || user.email.toLowerCase() === booking.guestEmail.toLowerCase());
    if (!ownsBooking && !['manager', 'admin'].includes(user?.role || '')) {
      return response({ error: 'You cannot cancel this reservation.' }, 403);
    }
    booking.status = 'cancelled';
    booking.cancelledAt = now;
    booking.cancelReason = String(body.reason || '');
    booking.updatedAt = now;
    writeDatabase(db);
    return response({ booking });
  }

  if (path === '/api/notifications' && method === 'GET') {
    if (!user) return response({ error: 'Sign in required.' }, 401);
    return response({ notifications: db.notifications.filter((item) =>
      item.targetRoles.includes(user.role) && (!item.targetUserId || item.targetUserId === user.id)
    ) });
  }
  const notificationMatch = path.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notificationMatch && method === 'POST' && user) {
    const notification = db.notifications.find((item) => item.id === notificationMatch[1]);
    if (notification && !notification.readByUserIds.includes(user.id)) notification.readByUserIds.push(user.id);
    writeDatabase(db);
    return response({ success: true });
  }

  if (path === '/api/cashier/overview' && method === 'GET') {
    const overview = overviewData(db);
    return response({ bookings: overview.bookings, payments: overview.payments, categories: overview.categories, services: overview.services, settings: overview.settings });
  }
  if (path === '/api/manager/overview' && method === 'GET') return response(overviewData(db));
  if (path === '/api/admin/overview' && method === 'GET') return response(overviewData(db));

  const payloadResult = await handleOtherLocalApi(path, method, body, db, user, now);
  writeDatabase(db);
  return payloadResult;
}

async function handleOtherLocalApi(
  path: string,
  method: string,
  body: Record<string, any>,
  db: LocalDatabase,
  user: StoredUser | undefined,
  now: string
): Promise<LocalResult> {
  if (method === 'POST' && path === '/api/reviews') {
    const review = {
      id: `rev-${crypto.randomUUID()}`,
      userId: user?.id,
      guestName: user?.name || String(body.guestName || 'Guest'),
      guestLocation: String(body.guestLocation || ''),
      roomCategoryName: String(body.roomCategoryName || ''),
      rating: Number(body.rating || 5),
      title: String(body.title || ''),
      comment: String(body.comment || ''),
      status: 'pending' as const,
      stayDate: new Date().toISOString().slice(0, 10),
      createdAt: now,
    };
    db.reviews.unshift(review);
    return response({ review }, 201);
  }
  if (method === 'PUT' && path === '/api/guest/profile' && user) {
    Object.assign(user, { name: body.name, phone: body.phone, nationality: body.nationality });
    return response({ user: publicUser(user) });
  }
  if (method === 'POST' && path === '/api/restaurant/orders') {
    const items: RestaurantOrder['items'] = (Array.isArray(body.items) ? body.items : []).flatMap((requested: { itemId: string; quantity: number }) => {
      const menuItem = db.menu.find((item) => item.id === requested.itemId);
      return menuItem ? [{ itemId: menuItem.id, name: menuItem.name, quantity: requested.quantity, unitPriceETB: menuItem.priceETB }] : [];
    });
    const order = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber: `DIN-${Math.floor(400 + Math.random() * 600)}`,
      guestName: String(body.guestName || user?.name || 'Guest'),
      roomNumber: String(body.roomNumber || ''),
      deliveryType: (body.deliveryType === 'Restaurant Table' ? 'Restaurant Table' : 'Room Service') as RestaurantOrder['deliveryType'],
      items,
      totalETB: items.reduce((total, item) => total + item.quantity * item.unitPriceETB, 0),
      notes: String(body.notes || ''),
      status: 'received' as const,
      createdAt: now,
    };
    db.restaurantOrders.unshift(order);
    return response({ order }, 201);
  }
  if (method === 'POST' && path === '/api/tours') {
    const inquiry = {
      id: `tour-${crypto.randomUUID()}`,
      guestName: String(body.guestName || ''),
      phoneOrEmail: String(body.phoneOrEmail || ''),
      tourTitle: String(body.tourTitle || ''),
      preferredDate: String(body.preferredDate || ''),
      guestsCount: Number(body.guestsCount || 1),
      notes: String(body.notes || ''),
      status: 'new' as const,
      createdAt: now,
    };
    db.tourInquiries.unshift(inquiry);
    return response({ tour: inquiry }, 201);
  }
  if (method === 'POST' && path === '/api/contact') {
    const inquiry: ContactInquiry = {
      id: `cnt-${crypto.randomUUID()}`,
      name: String(body.name || ''),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      subject: String(body.subject || ''),
      message: String(body.message || ''),
      status: 'unread',
      createdAt: now,
    };
    db.contactInquiries.unshift(inquiry);
    return response({ inquiry }, 201);
  }

  const routeMatch = path.match(/^\/api\/(cashier|manager|admin)\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?$/);
  if (!routeMatch) return response({ error: `Unsupported local operation: ${method} ${path}` }, 501);
  const [, area, resource, id, action] = routeMatch;

  if (area === 'cashier' && resource === 'bookings' && id) {
    const booking = db.bookings.find((item) => item.id === id);
    if (!booking) return response({ error: 'Reservation not found.' }, 404);
    if (action === 'charges' && method === 'POST') {
      const quantity = Math.max(1, Number(body.quantity || 1));
      const unitPriceETB = Math.max(0, Number(body.unitPriceETB || 0));
      booking.additionalCharges.push({
        id: `chg-${crypto.randomUUID()}`,
        description: String(body.description || 'Additional charge'),
        category: body.category || 'Other',
        quantity,
        unitPriceETB,
        totalETB: quantity * unitPriceETB,
        addedBy: user?.name || 'Hotel team',
        addedAt: now,
      });
      updateBookingTotals(booking);
      return response({ booking });
    }
    if (action === 'discount' && method === 'POST') {
      booking.discountETB = Math.max(0, Number(body.discountETB || 0));
      updateBookingTotals(booking);
      return response({ booking });
    }
  }
  if (area === 'cashier' && resource === 'payments' && method === 'POST') {
    const booking = db.bookings.find((item) => item.id === body.bookingId);
    if (!booking) return response({ error: 'Reservation not found.' }, 404);
    const payment = {
      id: `pay-${crypto.randomUUID()}`,
      receiptNumber: `RCP-${Date.now()}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      guestName: booking.guestName,
      roomNumber: booking.roomNumber,
      amountETB: Math.max(0, Number(body.amountETB || 0)),
      method: body.method,
      transactionRef: String(body.transactionRef || ''),
      notes: String(body.notes || ''),
      processedById: user?.id || '',
      processedByName: user?.name || 'Hotel team',
      createdAt: now,
    };
    booking.paidAmountETB += payment.amountETB;
    updateBookingTotals(booking);
    db.payments.unshift(payment);
    return response({ payment }, 201);
  }

  if (area === 'manager' && resource === 'bookings' && id && action === 'status') {
    const booking = db.bookings.find((item) => item.id === id);
    if (!booking) return response({ error: 'Reservation not found.' }, 404);
    booking.status = body.status;
    booking.updatedAt = now;
    return response({ booking });
  }
  if (area === 'manager' && resource === 'rooms' && id && method === 'PATCH') {
    const room = db.rooms.find((item) => item.id === id);
    if (!room) return response({ error: 'Room not found.' }, 404);
    room.status = body.status;
    room.notes = body.notes;
    return response({ room });
  }

  if (area === 'manager' && resource === 'housekeeping') {
    if (method === 'POST') {
      const room = db.rooms.find((item) => item.roomNumber === body.roomNumber);
      const task: HousekeepingTask = {
        id: `hk-${crypto.randomUUID()}`,
        roomId: room?.id || '',
        roomNumber: String(body.roomNumber || ''),
        taskType: body.taskType,
        assignedStaff: String(body.assignedStaff || ''),
        priority: body.priority,
        notes: String(body.notes || ''),
        status: 'pending',
        updatedAt: now,
      };
      db.housekeeping.unshift(task);
      return response({ task }, 201);
    }
    if (id && method === 'PATCH') {
      const task = db.housekeeping.find((item) => item.id === id);
      if (task) Object.assign(task, body, { updatedAt: now });
      return response({ task });
    }
  }
  if (area === 'manager' && resource === 'maintenance') {
    if (method === 'POST') {
      const ticket: MaintenanceTicket = {
        id: `mnt-${crypto.randomUUID()}`,
        roomNumber: String(body.roomNumber || ''),
        category: body.category,
        description: String(body.description || ''),
        priority: body.priority,
        reportedBy: user?.name || 'Hotel team',
        status: 'open',
        createdAt: now,
      };
      db.maintenance.unshift(ticket);
      return response({ ticket }, 201);
    }
    if (id && method === 'PATCH') {
      const ticket = db.maintenance.find((item) => item.id === id);
      if (ticket) Object.assign(ticket, body);
      return response({ ticket });
    }
  }
  if (area === 'manager' && resource === 'orders' && id && method === 'PATCH') {
    const order = db.restaurantOrders.find((item) => item.id === id);
    if (order) Object.assign(order, body);
    return response({ order });
  }
  if (area === 'manager' && resource === 'tours' && id && method === 'PATCH') {
    const tour = db.tourInquiries.find((item) => item.id === id);
    if (tour) Object.assign(tour, body);
    return response({ tour });
  }
  if (area === 'manager' && resource === 'reviews' && id && method === 'PATCH') {
    const review = db.reviews.find((item) => item.id === id);
    if (review) Object.assign(review, body);
    return response({ review });
  }

  if (area === 'admin' && resource === 'users') {
    if (method === 'POST') {
      const created: StoredUser = {
        id: `usr-${crypto.randomUUID()}`,
        name: String(body.name || ''),
        email: String(body.email || '').toLowerCase(),
        phone: String(body.phone || ''),
        nationality: String(body.nationality || 'Ethiopia'),
        role: body.role as UserRole,
        department: String(body.department || ''),
        active: true,
        loyaltyPoints: 0,
        createdAt: now,
        password: String(body.password || DEMO_PASSWORD),
      };
      db.users.push(created);
      return response({ user: publicUser(created) }, 201);
    }
    if (id && method === 'PATCH') {
      const target = db.users.find((item) => item.id === id);
      if (!target) return response({ error: 'User not found.' }, 404);
      Object.assign(target, body);
      return response({ user: publicUser(target) });
    }
    if (id && method === 'DELETE') {
      db.users = db.users.filter((item) => item.id !== id);
      return response({ success: true });
    }
  }
  if (area === 'admin' && resource === 'categories' && id && method === 'PATCH') {
    const category = db.categories.find((item) => item.id === id);
    if (!category) return response({ error: 'Category not found.' }, 404);
    Object.assign(category, body);
    return response({ category });
  }
  if (area === 'admin' && resource === 'rooms') {
    if (method === 'POST') {
      const room: RoomUnit = {
        id: `room-${crypto.randomUUID()}`,
        roomNumber: String(body.roomNumber || ''),
        floor: Number(body.floor || 1),
        categoryId: body.categoryId as RoomCategoryId,
        hasBalcony: Boolean(body.hasBalcony),
        notes: String(body.notes || ''),
        status: 'available',
      };
      db.rooms.push(room);
      return response({ room }, 201);
    }
    if (id && method === 'DELETE') {
      db.rooms = db.rooms.filter((item) => item.id !== id);
      return response({ success: true });
    }
  }
  if (area === 'admin' && resource === 'services') {
    if (method === 'POST') {
      const service: HotelService = {
        id: `srv-${crypto.randomUUID()}`,
        name: String(body.name || ''),
        category: body.category,
        description: String(body.description || ''),
        schedule: String(body.schedule || ''),
        priceETB: Number(body.priceETB || 0),
        complimentary: Boolean(body.complimentary),
        featured: false,
        image: '',
        active: true,
      };
      db.services.push(service);
      return response({ service }, 201);
    }
    if (id && method === 'PATCH') {
      const service = db.services.find((item) => item.id === id);
      if (service) Object.assign(service, body);
      return response({ service });
    }
    if (id && method === 'DELETE') {
      db.services = db.services.filter((item) => item.id !== id);
      return response({ success: true });
    }
  }
  if (area === 'admin' && resource === 'offers') {
    if (method === 'POST') {
      const offer: PromotionalOffer = {
        id: `offer-${crypto.randomUUID()}`,
        title: String(body.title || ''),
        code: String(body.code || '').toUpperCase(),
        discountPercent: Number(body.discountPercent || 0),
        validUntil: String(body.validUntil || ''),
        categoryTag: String(body.categoryTag || ''),
        description: String(body.description || ''),
        active: true,
      };
      db.offers.push(offer);
      return response({ offer }, 201);
    }
    if (id && method === 'PATCH') {
      const offer = db.offers.find((item) => item.id === id);
      if (offer) Object.assign(offer, body);
      return response({ offer });
    }
  }
  if (area === 'admin' && resource === 'expenses' && method === 'POST') {
    const expense: HotelExpense = {
      id: `exp-${crypto.randomUUID()}`,
      date: String(body.date || ''),
      category: body.category,
      description: String(body.description || ''),
      amountETB: Number(body.amountETB || 0),
      recordedBy: user?.name || 'Hotel team',
    };
    db.expenses.unshift(expense);
    return response({ expense }, 201);
  }
  if (area === 'admin' && resource === 'settings' && method === 'PUT') {
    db.settings = body.settings;
    db.cms = body.cms;
    return response({ settings: db.settings, cms: db.cms });
  }

  return response({ error: `Unsupported local operation: ${method} ${path}` }, 501);
}
