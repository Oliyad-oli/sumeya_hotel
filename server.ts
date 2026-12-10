import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  Booking,
  BookingChargeItem,
  GuestReview,
  HotelExpense,
  HotelService,
  HousekeepingTask,
  MaintenanceTicket,
  PaymentMethod,
  PaymentRecord,
  PromotionalOffer,
  RoomCategoryId,
  RoomStatus,
  RoomUnit,
  UserRole,
} from './src/types/index.ts';
import {
  calculateBookingPricing,
  calculateNights,
  calculateOccupancyRate,
  canCancelBooking,
  findAvailableRoomForDates,
  generateBookingReference,
  isRoomAvailableForDates,
  isValidDateRange,
} from './src/utils/bookingMath.ts';
import {
  createAuthMiddleware,
  hashPassword,
  revokeSessionToken,
  signSessionToken,
  verifyPassword,
} from './server/auth.ts';
import type { AuthenticatedRequest } from './server/auth.ts';
import {
  appendActivityLog,
  appendNotification,
  loadDatabase,
  sanitizeUser,
  saveDatabase,
} from './server/db.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  const db = loadDatabase();
  const { attachUserIfPresent, requireAuth, requireRole } = createAuthMiddleware((userId) => {
    const found = db.users.find((u) => u.id === userId);
    return found ? sanitizeUser(found) : undefined;
  });

  app.use('/api', attachUserIfPresent);

  // ---------------------------------------------------------------------------
  // 1. PUBLIC BOOTSTRAP & AVAILABILITY
  // ---------------------------------------------------------------------------
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hotel: db.settings.hotelName });
  });

  app.get('/api/public/bootstrap', (_req: Request, res: Response) => {
    const publishedReviews = db.reviews.filter((r) => r.status === 'published');
    res.json({
      categories: db.categories,
      rooms: db.rooms,
      services: db.services.filter((s) => s.active),
      offers: db.offers.filter((o) => o.active),
      reviews: publishedReviews,
      menu: db.menu.filter((m) => m.available),
      settings: db.settings,
      cms: db.cms,
      occupancyRate: calculateOccupancyRate(db.rooms),
    });
  });

  app.get('/api/rooms/availability', (req: Request, res: Response) => {
    const checkIn = String(req.query.checkIn || '');
    const checkOut = String(req.query.checkOut || '');
    const guests = Math.max(1, Number(req.query.guests || 1));

    if (!isValidDateRange(checkIn, checkOut)) {
      return res.status(400).json({ error: 'Please select valid check-in and check-out dates.' });
    }

    const nights = calculateNights(checkIn, checkOut);
    const results = db.categories.map((cat) => {
      const availableUnits = db.rooms.filter(
        (room) =>
          room.categoryId === cat.id &&
          isRoomAvailableForDates(room, db.bookings, checkIn, checkOut)
      );
      const meetsCapacity = cat.maxGuests >= guests;
      const pricing = calculateBookingPricing({
        roomRateETB: cat.baseRateETB,
        nights,
        additionalCharges: [],
        discountETB: 0,
        vatRatePercent: db.settings.vatRatePercent,
        serviceChargePercent: db.settings.serviceChargePercent,
        paidAmountETB: 0,
      });

      return {
        category: cat,
        availableCount: availableUnits.length,
        availableRoomNumbers: availableUnits.map((u) => u.roomNumber),
        meetsCapacity,
        nights,
        estimatedTotalETB: pricing.totalAmountETB,
      };
    });

    res.json({ checkIn, checkOut, guests, nights, availability: results });
  });

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATION & REGISTRATION
  // ---------------------------------------------------------------------------
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (!user.active) {
      return res.status(403).json({ error: 'Account is currently suspended. Contact hotel admin.' });
    }

    user.lastLoginAt = new Date().toISOString();
    appendActivityLog(db, {
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'USER_LOGIN',
      targetType: 'auth',
      targetId: user.id,
      details: `${user.name} (${user.role}) signed in.`,
    });
    saveDatabase(db);

    const token = signSessionToken(user);
    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const nationality = String(req.body?.nationality || 'Ethiopia').trim();
    const password = String(req.body?.password || '');

    if (!name || !email || !phone || password.length < 6) {
      return res.status(400).json({
        error: 'Name, valid email, phone number, and a password of at least 6 characters are required.',
      });
    }

    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Security rule: public registration ALWAYS assigns role 'guest'
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      nationality,
      role: 'guest' as UserRole,
      active: true,
      loyaltyPoints: 250,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };

    db.users.push(newUser);
    appendActivityLog(db, {
      actorId: newUser.id,
      actorName: newUser.name,
      actorRole: 'guest',
      action: 'GUEST_REGISTERED',
      targetType: 'auth',
      targetId: newUser.id,
      details: `New guest account registered: ${newUser.email}.`,
    });
    saveDatabase(db);

    const token = signSessionToken(newUser);
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    revokeSessionToken(req.authToken);
    res.json({ success: true });
  });

  // ---------------------------------------------------------------------------
  // 3. PUBLIC & GUEST BOOKING CREATION, LOOKUP, AND GUEST PORTAL
  // ---------------------------------------------------------------------------
  app.post('/api/bookings', (req: AuthenticatedRequest, res: Response) => {
    const guestName = String(req.body?.guestName || req.authUser?.name || '').trim();
    const guestEmail = String(req.body?.guestEmail || req.authUser?.email || '').trim().toLowerCase();
    const guestPhone = String(req.body?.guestPhone || req.authUser?.phone || '').trim();
    const nationality = String(req.body?.nationality || req.authUser?.nationality || 'Ethiopia').trim();
    const categoryId = String(req.body?.categoryId || '') as RoomCategoryId;
    const checkInDate = String(req.body?.checkInDate || '');
    const checkOutDate = String(req.body?.checkOutDate || '');
    const adults = Math.max(1, Number(req.body?.adults || 1));
    const children = Math.max(0, Number(req.body?.children || 0));
    const specialRequests = String(req.body?.specialRequests || '').trim();
    const promoCode = String(req.body?.promoCode || '').trim().toUpperCase();
    const preferBalcony = Boolean(req.body?.preferBalcony);

    if (!guestName || !guestEmail || !guestPhone || !categoryId) {
      return res.status(400).json({ error: 'Guest name, email, phone, and room category are required.' });
    }
    if (!isValidDateRange(checkInDate, checkOutDate)) {
      return res.status(400).json({ error: 'Check-out date must be at least 1 night after check-in date.' });
    }

    const category = db.categories.find((c) => c.id === categoryId);
    if (!category) {
      return res.status(404).json({ error: 'Selected room category not found.' });
    }

    const availableRoom = findAvailableRoomForDates(
      db.rooms,
      db.bookings,
      categoryId,
      checkInDate,
      checkOutDate,
      preferBalcony
    );

    if (!availableRoom) {
      return res.status(409).json({
        error: `No ${category.name} units are available between ${checkInDate} and ${checkOutDate}. Please choose another date range or room category.`,
      });
    }

    const nights = calculateNights(checkInDate, checkOutDate);
    let discountETB = 0;
    let appliedCode: string | undefined;
    if (promoCode) {
      const offer = db.offers.find((o) => o.active && o.code.toUpperCase() === promoCode);
      if (offer) {
        discountETB = Math.round((category.baseRateETB * nights * offer.discountPercent) / 100);
        appliedCode = offer.code;
      }
    }

    const pricing = calculateBookingPricing({
      roomRateETB: category.baseRateETB,
      nights,
      additionalCharges: [],
      discountETB,
      vatRatePercent: db.settings.vatRatePercent,
      serviceChargePercent: db.settings.serviceChargePercent,
      paidAmountETB: 0,
    });

    const newBooking: Booking = {
      id: `bkg-${Date.now()}`,
      reference: generateBookingReference(db.bookings.length),
      userId: req.authUser?.id,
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
      adults,
      children,
      specialRequests,
      promoCode: appliedCode,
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.bookings.unshift(newBooking);

    if (availableRoom.status === 'available') {
      const today = new Date().toISOString().slice(0, 10);
      if (checkInDate <= today) {
        availableRoom.status = 'reserved';
      }
    }

    appendActivityLog(db, {
      actorId: req.authUser?.id || 'public-web',
      actorName: guestName,
      actorRole: req.authUser?.role || 'guest',
      action: 'BOOKING_CREATED',
      targetType: 'booking',
      targetId: newBooking.id,
      details: `Created reservation ${newBooking.reference} (${category.name}, Room ${availableRoom.roomNumber}) for ${nights} nights.`,
    });

    appendNotification(db, {
      targetRoles: ['cashier', 'manager', 'admin'],
      title: `New Reservation: ${newBooking.reference}`,
      message: `${guestName} booked Room ${availableRoom.roomNumber} (${checkInDate} → ${checkOutDate}).`,
      category: 'booking',
    });

    saveDatabase(db);
    res.status(201).json({ booking: newBooking });
  });

  app.get('/api/bookings/lookup', (req: Request, res: Response) => {
    const reference = String(req.query.reference || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!reference || !email) {
      return res.status(400).json({ error: 'Booking reference and guest email are required.' });
    }
    const found = db.bookings.find(
      (b) => b.reference.toUpperCase() === reference && b.guestEmail.toLowerCase() === email
    );
    if (!found) {
      return res.status(404).json({ error: 'No reservation matched that reference and email.' });
    }
    res.json({ booking: found });
  });

  app.get('/api/guest/bookings', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const myBookings = db.bookings.filter(
      (b) => b.userId === user.id || b.guestEmail.toLowerCase() === user.email.toLowerCase()
    );
    const myPayments = db.payments.filter((p) =>
      myBookings.some((b) => b.id === p.bookingId)
    );
    res.json({ bookings: myBookings, payments: myPayments });
  });

  app.post('/api/bookings/:id/cancel', (req: AuthenticatedRequest, res: Response) => {
    const booking = db.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }

    const emailVerify = String(req.body?.guestEmail || '').trim().toLowerCase();
    const isStaff = req.authUser && ['admin', 'manager'].includes(req.authUser.role);
    const isOwner =
      req.authUser &&
      (booking.userId === req.authUser.id ||
        booking.guestEmail.toLowerCase() === req.authUser.email.toLowerCase());
    const matchesLookupEmail = emailVerify && emailVerify === booking.guestEmail.toLowerCase();

    if (!isStaff && !isOwner && !matchesLookupEmail) {
      return res.status(403).json({ error: 'Not authorized to cancel this reservation.' });
    }

    if (!isStaff) {
      const check = canCancelBooking(booking, db.settings.cancellationHoursBefore);
      if (!check.allowed) {
        return res.status(400).json({ error: check.reason });
      }
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();
    booking.cancelReason = String(req.body?.reason || 'Cancelled by guest').trim();
    booking.updatedAt = new Date().toISOString();

    const room = db.rooms.find((r) => r.id === booking.roomId);
    if (room && room.status === 'reserved') {
      room.status = 'available';
    }

    appendActivityLog(db, {
      actorId: req.authUser?.id || 'guest-lookup',
      actorName: req.authUser?.name || booking.guestName,
      actorRole: req.authUser?.role || 'guest',
      action: 'BOOKING_CANCELLED',
      targetType: 'booking',
      targetId: booking.id,
      details: `Cancelled reservation ${booking.reference} (${booking.cancelReason}).`,
    });

    appendNotification(db, {
      targetRoles: ['manager', 'admin', 'cashier'],
      title: `Booking Cancelled: ${booking.reference}`,
      message: `${booking.guestName} cancelled Room ${booking.roomNumber}.`,
      category: 'booking',
    });

    saveDatabase(db);
    res.json({ booking });
  });

  app.put('/api/guest/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const userRecord = db.users.find((u) => u.id === req.authUser!.id);
    if (!userRecord) return res.status(404).json({ error: 'User not found.' });

    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const nationality = String(req.body?.nationality || '').trim();

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone number cannot be empty.' });
    }

    userRecord.name = name;
    userRecord.phone = phone;
    if (nationality) userRecord.nationality = nationality;

    saveDatabase(db);
    res.json({ user: sanitizeUser(userRecord) });
  });

  app.post('/api/reviews', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
    const title = String(req.body?.title || '').trim();
    const comment = String(req.body?.comment || '').trim();
    const roomCategoryName = String(req.body?.roomCategoryName || 'Sumeya Hotel Stay').trim();
    const guestLocation = String(req.body?.guestLocation || req.authUser?.nationality || 'Ethiopia').trim();

    if (!title || !comment) {
      return res.status(400).json({ error: 'Review headline and comments are required.' });
    }

    const review: GuestReview = {
      id: `rev-${Date.now()}`,
      userId: req.authUser!.id,
      guestName: req.authUser!.name,
      guestLocation,
      roomCategoryName,
      rating,
      title,
      comment,
      status: 'published',
      stayDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(review);
    appendActivityLog(db, {
      actorId: req.authUser!.id,
      actorName: req.authUser!.name,
      actorRole: req.authUser!.role,
      action: 'REVIEW_SUBMITTED',
      targetType: 'review',
      targetId: review.id,
      details: `${req.authUser!.name} submitted a ${rating}-star review.`,
    });
    appendNotification(db, {
      targetRoles: ['manager', 'admin'],
      title: `New ${rating}★ Guest Review`,
      message: `${req.authUser!.name}: "${title}"`,
      category: 'review',
    });
    saveDatabase(db);
    res.status(201).json({ review });
  });

  // Public restaurant, tour, and contact forms
  app.post('/api/restaurant/orders', (req: Request, res: Response) => {
    const guestName = String(req.body?.guestName || '').trim();
    const roomNumber = String(req.body?.roomNumber || '').trim();
    const deliveryType = req.body?.deliveryType === 'Restaurant Table' ? 'Restaurant Table' : 'Room Service';
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const notes = String(req.body?.notes || '').trim();

    if (!guestName || items.length === 0) {
      return res.status(400).json({ error: 'Guest name and at least one dish are required.' });
    }

    const validatedItems = items
      .map((item: { itemId: string; quantity: number }) => {
        const menuEntry = db.menu.find((m) => m.id === item.itemId);
        if (!menuEntry) return null;
        const qty = Math.max(1, Number(item.quantity || 1));
        return {
          itemId: menuEntry.id,
          name: menuEntry.name,
          quantity: qty,
          unitPriceETB: menuEntry.priceETB,
        };
      })
      .filter(Boolean) as { itemId: string; name: string; quantity: number; unitPriceETB: number }[];

    if (validatedItems.length === 0) {
      return res.status(400).json({ error: 'No valid menu items selected.' });
    }

    const totalETB = validatedItems.reduce((sum, i) => sum + i.quantity * i.unitPriceETB, 0);
    const order = {
      id: `ord-${Date.now()}`,
      orderNumber: `DIN-${400 + db.restaurantOrders.length + 1}`,
      guestName,
      roomNumber: roomNumber || undefined,
      deliveryType: deliveryType as 'Room Service' | 'Restaurant Table',
      items: validatedItems,
      totalETB,
      notes,
      status: 'received' as const,
      createdAt: new Date().toISOString(),
    };

    db.restaurantOrders.unshift(order);
    appendNotification(db, {
      targetRoles: ['manager', 'cashier', 'admin'],
      title: `New Dining Order ${order.orderNumber}`,
      message: `${guestName} (${deliveryType}${roomNumber ? ` · Room ${roomNumber}` : ''}) — ETB ${totalETB}`,
      category: 'booking',
    });
    saveDatabase(db);
    res.status(201).json({ order });
  });

  app.post('/api/tours', (req: Request, res: Response) => {
    const guestName = String(req.body?.guestName || '').trim();
    const phoneOrEmail = String(req.body?.phoneOrEmail || '').trim();
    const tourTitle = String(req.body?.tourTitle || '').trim();
    const preferredDate = String(req.body?.preferredDate || '').trim();
    const guestsCount = Math.max(1, Number(req.body?.guestsCount || 1));
    const notes = String(req.body?.notes || '').trim();

    if (!guestName || !phoneOrEmail || !tourTitle || !preferredDate) {
      return res.status(400).json({ error: 'All tour inquiry fields are required.' });
    }

    const inquiry = {
      id: `tour-${Date.now()}`,
      guestName,
      phoneOrEmail,
      tourTitle,
      preferredDate,
      guestsCount,
      notes,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    db.tourInquiries.unshift(inquiry);
    appendNotification(db, {
      targetRoles: ['manager', 'admin'],
      title: 'New Harar Tour Inquiry',
      message: `${guestName} requested "${tourTitle}" for ${guestsCount} guest(s).`,
      category: 'booking',
    });
    saveDatabase(db);
    res.status(201).json({ inquiry });
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    }

    const inquiry = {
      id: `cnt-${Date.now()}`,
      name,
      email,
      phone,
      subject,
      message,
      status: 'unread' as const,
      createdAt: new Date().toISOString(),
    };
    db.contactInquiries.unshift(inquiry);
    saveDatabase(db);
    res.status(201).json({ inquiry });
  });

  // ---------------------------------------------------------------------------
  // 4. NOTIFICATIONS (All Signed-In Users)
  // ---------------------------------------------------------------------------
  app.get('/api/notifications', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const relevant = db.notifications.filter((n) => {
      if (!n.targetRoles.includes(user.role)) return false;
      if (n.targetUserId && n.targetUserId !== user.id && user.role === 'guest') return false;
      return true;
    });
    res.json({ notifications: relevant });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const notif = db.notifications.find((n) => n.id === req.params.id);
    if (notif && !notif.readByUserIds.includes(req.authUser!.id)) {
      notif.readByUserIds.push(req.authUser!.id);
      saveDatabase(db);
    }
    res.json({ success: true });
  });

  // ---------------------------------------------------------------------------
  // 5. CASHIER WORKSPACE ENDPOINTS (cashier, manager, admin)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/cashier/overview',
    requireAuth,
    requireRole('cashier', 'manager', 'admin'),
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({
        bookings: db.bookings,
        payments: db.payments,
        categories: db.categories,
        services: db.services,
        settings: db.settings,
      });
    }
  );

  app.post(
    '/api/cashier/bookings/:id/charges',
    requireAuth,
    requireRole('cashier', 'manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const booking = db.bookings.find((b) => b.id === req.params.id);
      if (!booking) return res.status(404).json({ error: 'Booking not found.' });

      const description = String(req.body?.description || '').trim();
      const category = (req.body?.category || 'Other') as BookingChargeItem['category'];
      const quantity = Math.max(1, Number(req.body?.quantity || 1));
      const unitPriceETB = Math.max(0, Number(req.body?.unitPriceETB || 0));

      if (!description || unitPriceETB <= 0) {
        return res.status(400).json({ error: 'Charge description and positive unit price required.' });
      }

      const newCharge: BookingChargeItem = {
        id: `chg-${Date.now()}`,
        description,
        category,
        quantity,
        unitPriceETB,
        totalETB: Math.round(quantity * unitPriceETB),
        addedBy: `${req.authUser!.name} (${req.authUser!.role})`,
        addedAt: new Date().toISOString(),
      };

      booking.additionalCharges.push(newCharge);
      const repriced = calculateBookingPricing({
        roomRateETB: booking.roomRateETB,
        nights: booking.nights,
        additionalCharges: booking.additionalCharges,
        discountETB: booking.discountETB,
        vatRatePercent: db.settings.vatRatePercent,
        serviceChargePercent: db.settings.serviceChargePercent,
        paidAmountETB: booking.paidAmountETB,
      });

      Object.assign(booking, repriced, { updatedAt: new Date().toISOString() });

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: 'FOLIO_CHARGE_ADDED',
        targetType: 'booking',
        targetId: booking.id,
        details: `Added "${description}" (ETB ${newCharge.totalETB}) to folio ${booking.reference}.`,
      });
      saveDatabase(db);
      res.json({ booking });
    }
  );

  app.post(
    '/api/cashier/bookings/:id/discount',
    requireAuth,
    requireRole('cashier', 'manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const booking = db.bookings.find((b) => b.id === req.params.id);
      if (!booking) return res.status(404).json({ error: 'Booking not found.' });

      const discountETB = Math.max(0, Math.round(Number(req.body?.discountETB || 0)));
      booking.discountETB = discountETB;

      const repriced = calculateBookingPricing({
        roomRateETB: booking.roomRateETB,
        nights: booking.nights,
        additionalCharges: booking.additionalCharges,
        discountETB,
        vatRatePercent: db.settings.vatRatePercent,
        serviceChargePercent: db.settings.serviceChargePercent,
        paidAmountETB: booking.paidAmountETB,
      });

      Object.assign(booking, repriced, { updatedAt: new Date().toISOString() });

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: 'DISCOUNT_APPLIED',
        targetType: 'booking',
        targetId: booking.id,
        details: `Updated discount to ETB ${discountETB} on folio ${booking.reference}.`,
      });
      saveDatabase(db);
      res.json({ booking });
    }
  );

  app.post(
    '/api/cashier/payments',
    requireAuth,
    requireRole('cashier', 'manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const bookingId = String(req.body?.bookingId || '');
      const amountETB = Math.round(Number(req.body?.amountETB || 0));
      const method = String(req.body?.method || 'Cash (ETB)') as PaymentMethod;
      const transactionRef = String(req.body?.transactionRef || '').trim();
      const notes = String(req.body?.notes || '').trim();

      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) return res.status(404).json({ error: 'Booking not found.' });
      if (amountETB <= 0) return res.status(400).json({ error: 'Payment amount must be greater than zero.' });

      const receiptNumber = `RCP-${new Date().getFullYear()}-${String(845 + db.payments.length).padStart(4, '0')}`;
      const payment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        receiptNumber,
        bookingId: booking.id,
        bookingReference: booking.reference,
        guestName: booking.guestName,
        roomNumber: booking.roomNumber,
        amountETB,
        method,
        transactionRef: transactionRef || undefined,
        notes: notes || undefined,
        processedById: req.authUser!.id,
        processedByName: req.authUser!.name,
        createdAt: new Date().toISOString(),
      };

      db.payments.unshift(payment);
      booking.paidAmountETB += amountETB;

      const repriced = calculateBookingPricing({
        roomRateETB: booking.roomRateETB,
        nights: booking.nights,
        additionalCharges: booking.additionalCharges,
        discountETB: booking.discountETB,
        vatRatePercent: db.settings.vatRatePercent,
        serviceChargePercent: db.settings.serviceChargePercent,
        paidAmountETB: booking.paidAmountETB,
      });

      Object.assign(booking, repriced, { updatedAt: new Date().toISOString() });

      const staffMetric = db.staffMetrics.find((m) => m.staffId === req.authUser!.id);
      if (staffMetric) {
        staffMetric.transactionsProcessed += 1;
        staffMetric.tasksCompleted += 1;
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: 'PAYMENT_RECORDED',
        targetType: 'payment',
        targetId: payment.id,
        details: `Processed ${method} payment of ETB ${amountETB} (${receiptNumber}) for ${booking.reference}.`,
      });

      appendNotification(db, {
        targetRoles: ['manager', 'admin'],
        title: `Payment Received (${receiptNumber})`,
        message: `${req.authUser!.name} recorded ETB ${amountETB} via ${method} for Room ${booking.roomNumber}.`,
        category: 'payment',
      });

      saveDatabase(db);
      res.status(201).json({ payment, booking });
    }
  );

  // ---------------------------------------------------------------------------
  // 6. MANAGER WORKSPACE ENDPOINTS (manager, admin)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/manager/overview',
    requireAuth,
    requireRole('manager', 'admin'),
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({
        categories: db.categories,
        rooms: db.rooms,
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
        occupancyRate: calculateOccupancyRate(db.rooms),
      });
    }
  );

  app.post(
    '/api/manager/bookings/:id/status',
    requireAuth,
    requireRole('manager', 'admin', 'cashier'),
    (req: AuthenticatedRequest, res: Response) => {
      const booking = db.bookings.find((b) => b.id === req.params.id);
      if (!booking) return res.status(404).json({ error: 'Booking not found.' });

      const nextStatus = String(req.body?.status || '') as Booking['status'];
      if (!['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Invalid booking status.' });
      }

      if (req.authUser!.role === 'cashier' && !['checked_in', 'checked_out'].includes(nextStatus)) {
        return res.status(403).json({ error: 'Cashiers can only process check-in or check-out transitions.' });
      }

      booking.status = nextStatus;
      booking.updatedAt = new Date().toISOString();
      const room = db.rooms.find((r) => r.id === booking.roomId);

      if (nextStatus === 'checked_in') {
        booking.checkedInAt = new Date().toISOString();
        if (room) room.status = 'occupied';
      } else if (nextStatus === 'checked_out') {
        booking.checkedOutAt = new Date().toISOString();
        if (room) room.status = 'cleaning';
        db.housekeeping.unshift({
          id: `hk-${Date.now()}`,
          roomId: booking.roomId,
          roomNumber: booking.roomNumber,
          taskType: 'Turnover Clean',
          assignedStaff: 'Tigist Hailu',
          priority: 'high',
          status: 'pending',
          notes: `Auto-created after ${booking.guestName} check-out`,
          updatedAt: new Date().toISOString(),
        });
      } else if (nextStatus === 'cancelled') {
        booking.cancelledAt = new Date().toISOString();
        if (room && room.status === 'reserved') room.status = 'available';
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: `BOOKING_${nextStatus.toUpperCase()}`,
        targetType: 'booking',
        targetId: booking.id,
        details: `Updated ${booking.reference} (Room ${booking.roomNumber}) status to ${nextStatus}.`,
      });
      saveDatabase(db);
      res.json({ booking, room });
    }
  );

  app.patch(
    '/api/manager/rooms/:id/status',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const room = db.rooms.find((r) => r.id === req.params.id);
      if (!room) return res.status(404).json({ error: 'Room not found.' });
      const status = String(req.body?.status || '') as RoomStatus;
      if (!['available', 'occupied', 'reserved', 'cleaning', 'maintenance'].includes(status)) {
        return res.status(400).json({ error: 'Invalid room status.' });
      }
      room.status = status;
      if (status === 'available') {
        room.lastCleanedAt = new Date().toISOString().slice(0, 10);
      }
      if (typeof req.body?.notes === 'string') {
        room.notes = req.body.notes.trim();
      }
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: 'ROOM_STATUS_UPDATED',
        targetType: 'room',
        targetId: room.id,
        details: `Room ${room.roomNumber} marked as ${status}.`,
      });
      saveDatabase(db);
      res.json({ room });
    }
  );

  app.post(
    '/api/manager/housekeeping',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const roomNumber = String(req.body?.roomNumber || '').trim();
      const taskType = (req.body?.taskType || 'Turnover Clean') as HousekeepingTask['taskType'];
      const assignedStaff = String(req.body?.assignedStaff || 'Tigist Hailu').trim();
      const priority = req.body?.priority === 'high' ? 'high' : 'normal';
      const notes = String(req.body?.notes || '').trim();

      const room = db.rooms.find((r) => r.roomNumber === roomNumber);
      if (!room) return res.status(404).json({ error: 'Room number not found.' });

      const task: HousekeepingTask = {
        id: `hk-${Date.now()}`,
        roomId: room.id,
        roomNumber: room.roomNumber,
        taskType,
        assignedStaff,
        priority,
        status: 'pending',
        notes,
        updatedAt: new Date().toISOString(),
      };
      db.housekeeping.unshift(task);
      saveDatabase(db);
      res.status(201).json({ task });
    }
  );

  app.patch(
    '/api/manager/housekeeping/:id',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const task = db.housekeeping.find((t) => t.id === req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found.' });
      const status = req.body?.status as HousekeepingTask['status'];
      if (['pending', 'in_progress', 'completed'].includes(status)) {
        task.status = status;
        task.updatedAt = new Date().toISOString();
        if (status === 'completed') {
          const room = db.rooms.find((r) => r.id === task.roomId);
          if (room && room.status === 'cleaning') {
            room.status = 'available';
            room.lastCleanedAt = new Date().toISOString().slice(0, 10);
          }
        }
      }
      saveDatabase(db);
      res.json({ task });
    }
  );

  app.post(
    '/api/manager/maintenance',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const roomNumber = String(req.body?.roomNumber || '').trim();
      const category = (req.body?.category || 'Plumbing') as MaintenanceTicket['category'];
      const description = String(req.body?.description || '').trim();
      const priority = (req.body?.priority || 'medium') as MaintenanceTicket['priority'];
      if (!roomNumber || !description) {
        return res.status(400).json({ error: 'Room number and issue description are required.' });
      }
      const ticket: MaintenanceTicket = {
        id: `mnt-${Date.now()}`,
        roomNumber,
        category,
        description,
        priority,
        status: 'open',
        reportedBy: req.authUser!.name,
        createdAt: new Date().toISOString(),
      };
      db.maintenance.unshift(ticket);
      saveDatabase(db);
      res.status(201).json({ ticket });
    }
  );

  app.patch(
    '/api/manager/maintenance/:id',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const ticket = db.maintenance.find((m) => m.id === req.params.id);
      if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
      const status = req.body?.status as MaintenanceTicket['status'];
      if (['open', 'in_progress', 'resolved'].includes(status)) {
        ticket.status = status;
      }
      saveDatabase(db);
      res.json({ ticket });
    }
  );

  app.patch(
    '/api/manager/orders/:id',
    requireAuth,
    requireRole('manager', 'admin', 'cashier'),
    (req: AuthenticatedRequest, res: Response) => {
      const order = db.restaurantOrders.find((o) => o.id === req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      const status = req.body?.status;
      if (['received', 'preparing', 'delivered', 'cancelled'].includes(status)) {
        order.status = status;
      }
      saveDatabase(db);
      res.json({ order });
    }
  );

  app.patch(
    '/api/manager/tours/:id',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const tour = db.tourInquiries.find((t) => t.id === req.params.id);
      if (!tour) return res.status(404).json({ error: 'Tour inquiry not found.' });
      const status = req.body?.status;
      if (['new', 'scheduled', 'completed'].includes(status)) {
        tour.status = status;
      }
      saveDatabase(db);
      res.json({ tour });
    }
  );

  app.patch(
    '/api/manager/reviews/:id',
    requireAuth,
    requireRole('manager', 'admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const review = db.reviews.find((r) => r.id === req.params.id);
      if (!review) return res.status(404).json({ error: 'Review not found.' });
      if (['published', 'pending', 'hidden'].includes(req.body?.status)) {
        review.status = req.body.status;
      }
      if (typeof req.body?.managerReply === 'string') {
        review.managerReply = req.body.managerReply.trim();
      }
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        action: 'REVIEW_MODERATED',
        targetType: 'review',
        targetId: review.id,
        details: `Updated review by ${review.guestName} (${review.status}).`,
      });
      saveDatabase(db);
      res.json({ review });
    }
  );

  // ---------------------------------------------------------------------------
  // 7. ADMIN SYSTEM CONTROL ENDPOINTS (admin ONLY)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireRole('admin'),
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({
        users: db.users.map(sanitizeUser),
        categories: db.categories,
        rooms: db.rooms,
        bookings: db.bookings,
        payments: db.payments,
        services: db.services,
        offers: db.offers,
        reviews: db.reviews,
        activityLogs: db.activityLogs,
        settings: db.settings,
        cms: db.cms,
        expenses: db.expenses,
        staffMetrics: db.staffMetrics,
        contactInquiries: db.contactInquiries,
      });
    }
  );

  // Admin User & Staff Management
  app.get(
    '/api/admin/users',
    requireAuth,
    requireRole('admin'),
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({ users: db.users.map(sanitizeUser) });
    }
  );

  app.post(
    '/api/admin/users',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const name = String(req.body?.name || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const phone = String(req.body?.phone || '').trim();
      const nationality = String(req.body?.nationality || 'Ethiopia').trim();
      const role = String(req.body?.role || 'guest') as UserRole;
      const department = String(req.body?.department || '').trim();
      const password = String(req.body?.password || 'Sumeya@2026');

      if (!name || !email || !phone || !['guest', 'cashier', 'manager', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Valid name, email, phone, and role are required.' });
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return res.status(409).json({ error: 'Email already registered.' });
      }

      const created = {
        id: `usr-${Date.now()}`,
        name,
        email,
        phone,
        nationality,
        role,
        department: department || undefined,
        active: true,
        loyaltyPoints: 0,
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      };
      db.users.push(created);

      if (role !== 'guest') {
        db.staffMetrics.push({
          staffId: created.id,
          name: created.name,
          role: created.role,
          department: created.department || 'Hotel Operations',
          tasksCompleted: 0,
          transactionsProcessed: 0,
          satisfactionScore: 5.0,
          attendanceRate: 100,
        });
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'USER_CREATED',
        targetType: 'user',
        targetId: created.id,
        details: `Created ${role} account for ${name} (${email}).`,
      });
      saveDatabase(db);
      res.status(201).json({ user: sanitizeUser(created) });
    }
  );

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const target = db.users.find((u) => u.id === req.params.id);
      if (!target) return res.status(404).json({ error: 'User not found.' });

      if (typeof req.body?.name === 'string' && req.body.name.trim()) target.name = req.body.name.trim();
      if (typeof req.body?.phone === 'string' && req.body.phone.trim()) target.phone = req.body.phone.trim();
      if (typeof req.body?.department === 'string') target.department = req.body.department.trim();
      if (typeof req.body?.active === 'boolean') target.active = req.body.active;
      if (['guest', 'cashier', 'manager', 'admin'].includes(req.body?.role)) {
        target.role = req.body.role;
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'USER_UPDATED',
        targetType: 'user',
        targetId: target.id,
        details: `Updated user ${target.email} (role: ${target.role}, active: ${target.active}).`,
      });
      saveDatabase(db);
      res.json({ user: sanitizeUser(target) });
    }
  );

  app.delete(
    '/api/admin/users/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      if (req.params.id === req.authUser!.id) {
        return res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
      }
      const idx = db.users.findIndex((u) => u.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: 'User not found.' });
      const [removed] = db.users.splice(idx, 1);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'USER_DELETED',
        targetType: 'user',
        targetId: removed.id,
        details: `Deleted account ${removed.email}.`,
      });
      saveDatabase(db);
      res.json({ success: true });
    }
  );

  // Admin Categories & Rooms Management
  app.patch(
    '/api/admin/categories/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const cat = db.categories.find((c) => c.id === req.params.id);
      if (!cat) return res.status(404).json({ error: 'Category not found.' });

      if (typeof req.body?.name === 'string' && req.body.name.trim()) cat.name = req.body.name.trim();
      if (typeof req.body?.tagline === 'string') cat.tagline = req.body.tagline.trim();
      if (typeof req.body?.description === 'string') cat.description = req.body.description.trim();
      if (typeof req.body?.baseRateETB === 'number' && req.body.baseRateETB > 0) {
        cat.baseRateETB = Math.round(req.body.baseRateETB);
      }
      if (typeof req.body?.maxGuests === 'number' && req.body.maxGuests > 0) {
        cat.maxGuests = Math.round(req.body.maxGuests);
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'CATEGORY_UPDATED',
        targetType: 'room',
        targetId: cat.id,
        details: `Updated ${cat.name} rate to ETB ${cat.baseRateETB}/night.`,
      });
      saveDatabase(db);
      res.json({ category: cat });
    }
  );

  app.post(
    '/api/admin/rooms',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const roomNumber = String(req.body?.roomNumber || '').trim();
      const floor = Math.max(1, Number(req.body?.floor || 1));
      const categoryId = String(req.body?.categoryId || '') as RoomCategoryId;
      const hasBalcony = Boolean(req.body?.hasBalcony);
      const notes = String(req.body?.notes || '').trim();

      if (!roomNumber || !db.categories.some((c) => c.id === categoryId)) {
        return res.status(400).json({ error: 'Unique room number and valid category are required.' });
      }
      if (db.rooms.some((r) => r.roomNumber === roomNumber)) {
        return res.status(409).json({ error: `Room ${roomNumber} already exists.` });
      }

      const newRoom: RoomUnit = {
        id: `room-${Date.now()}`,
        roomNumber,
        floor,
        categoryId,
        status: 'available',
        hasBalcony,
        notes: notes || undefined,
        lastCleanedAt: new Date().toISOString().slice(0, 10),
      };
      db.rooms.push(newRoom);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'ROOM_CREATED',
        targetType: 'room',
        targetId: newRoom.id,
        details: `Added Room ${roomNumber} (Floor ${floor}, ${categoryId}).`,
      });
      saveDatabase(db);
      res.status(201).json({ room: newRoom });
    }
  );

  app.delete(
    '/api/admin/rooms/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const idx = db.rooms.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: 'Room not found.' });
      const room = db.rooms[idx];
      const hasActiveBooking = db.bookings.some(
        (b) => b.roomId === room.id && !['cancelled', 'checked_out'].includes(b.status)
      );
      if (hasActiveBooking) {
        return res.status(409).json({ error: `Room ${room.roomNumber} has active reservations.` });
      }
      db.rooms.splice(idx, 1);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'ROOM_DELETED',
        targetType: 'room',
        targetId: room.id,
        details: `Removed Room ${room.roomNumber}.`,
      });
      saveDatabase(db);
      res.json({ success: true });
    }
  );

  // Admin Services & Offers CRUD
  app.post(
    '/api/admin/services',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const name = String(req.body?.name || '').trim();
      const category = (req.body?.category || 'Leisure') as HotelService['category'];
      const description = String(req.body?.description || '').trim();
      const schedule = String(req.body?.schedule || 'Daily · 8:00 AM – 8:00 PM').trim();
      const priceETB = Math.max(0, Number(req.body?.priceETB || 0));
      const complimentary = Boolean(req.body?.complimentary);

      if (!name || !description) {
        return res.status(400).json({ error: 'Service name and description are required.' });
      }

      const srv: HotelService = {
        id: `srv-${Date.now()}`,
        name,
        category,
        description,
        schedule,
        priceETB,
        complimentary,
        featured: true,
        image: '/images/hotel/reception.jpg',
        active: true,
      };
      db.services.push(srv);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'SERVICE_CREATED',
        targetType: 'service',
        targetId: srv.id,
        details: `Added hotel service "${name}".`,
      });
      saveDatabase(db);
      res.status(201).json({ service: srv });
    }
  );

  app.patch(
    '/api/admin/services/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const srv = db.services.find((s) => s.id === req.params.id);
      if (!srv) return res.status(404).json({ error: 'Service not found.' });

      if (typeof req.body?.name === 'string' && req.body.name.trim()) srv.name = req.body.name.trim();
      if (typeof req.body?.description === 'string') srv.description = req.body.description.trim();
      if (typeof req.body?.schedule === 'string') srv.schedule = req.body.schedule.trim();
      if (typeof req.body?.priceETB === 'number') srv.priceETB = Math.max(0, req.body.priceETB);
      if (typeof req.body?.complimentary === 'boolean') srv.complimentary = req.body.complimentary;
      if (typeof req.body?.active === 'boolean') srv.active = req.body.active;

      saveDatabase(db);
      res.json({ service: srv });
    }
  );

  app.delete(
    '/api/admin/services/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const idx = db.services.findIndex((s) => s.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: 'Service not found.' });
      const [removed] = db.services.splice(idx, 1);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'SERVICE_DELETED',
        targetType: 'service',
        targetId: removed.id,
        details: `Deleted hotel service "${removed.name}".`,
      });
      saveDatabase(db);
      res.json({ success: true });
    }
  );

  app.post(
    '/api/admin/offers',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const title = String(req.body?.title || '').trim();
      const code = String(req.body?.code || '').trim().toUpperCase();
      const discountPercent = Math.min(80, Math.max(1, Number(req.body?.discountPercent || 10)));
      const validUntil = String(req.body?.validUntil || '').trim();
      const categoryTag = String(req.body?.categoryTag || 'Seasonal Offer').trim();
      const description = String(req.body?.description || '').trim();

      if (!title || !code || !validUntil) {
        return res.status(400).json({ error: 'Offer title, code, and expiry date are required.' });
      }

      const offer: PromotionalOffer = {
        id: `offer-${Date.now()}`,
        title,
        code,
        discountPercent,
        validUntil,
        categoryTag,
        description,
        active: true,
      };
      db.offers.unshift(offer);
      saveDatabase(db);
      res.status(201).json({ offer });
    }
  );

  app.patch(
    '/api/admin/offers/:id',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const offer = db.offers.find((o) => o.id === req.params.id);
      if (!offer) return res.status(404).json({ error: 'Offer not found.' });
      if (typeof req.body?.active === 'boolean') offer.active = req.body.active;
      saveDatabase(db);
      res.json({ offer });
    }
  );

  app.post(
    '/api/admin/expenses',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const date = String(req.body?.date || new Date().toISOString().slice(0, 10));
      const category = (req.body?.category || 'Utilities') as HotelExpense['category'];
      const description = String(req.body?.description || '').trim();
      const amountETB = Math.max(0, Number(req.body?.amountETB || 0));

      if (!description || amountETB <= 0) {
        return res.status(400).json({ error: 'Expense description and positive amount are required.' });
      }

      const expense: HotelExpense = {
        id: `exp-${Date.now()}`,
        date,
        category,
        description,
        amountETB,
        recordedBy: req.authUser!.name,
      };
      db.expenses.unshift(expense);
      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'EXPENSE_RECORDED',
        targetType: 'settings',
        details: `Recorded ETB ${amountETB} expense (${category}): ${description}.`,
      });
      saveDatabase(db);
      res.status(201).json({ expense });
    }
  );

  app.put(
    '/api/admin/settings',
    requireAuth,
    requireRole('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const incoming = req.body?.settings;
      const incomingCms = req.body?.cms;
      if (incoming && typeof incoming === 'object') {
        db.settings = {
          ...db.settings,
          ...incoming,
          vatRatePercent: Math.max(0, Number(incoming.vatRatePercent ?? db.settings.vatRatePercent)),
          serviceChargePercent: Math.max(0, Number(incoming.serviceChargePercent ?? db.settings.serviceChargePercent)),
          cancellationHoursBefore: Math.max(0, Number(incoming.cancellationHoursBefore ?? db.settings.cancellationHoursBefore)),
        };
      }
      if (incomingCms && typeof incomingCms === 'object') {
        db.cms = { ...db.cms, ...incomingCms };
      }

      appendActivityLog(db, {
        actorId: req.authUser!.id,
        actorName: req.authUser!.name,
        actorRole: 'admin',
        action: 'SETTINGS_UPDATED',
        targetType: 'settings',
        details: 'Updated hotel system policies, rates, and website CMS configuration.',
      });
      saveDatabase(db);
      res.json({ settings: db.settings, cms: db.cms });
    }
  );

  // ---------------------------------------------------------------------------
  // VITE MIDDLEWARE (DEV) OR STATIC ASSETS (PROD)
  // ---------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sumeya Hotel HMS Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Sumeya Hotel server:', err);
  process.exit(1);
});
