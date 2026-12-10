import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingPricing,
  calculateNights,
  calculateOccupancyRate,
  canCancelBooking,
  findAvailableRoomForDates,
  hasRoleAccess,
  isDateOverlap,
} from './bookingMath.ts';
import type { Booking, RoomUnit } from '../types/index.ts';

test('calculateNights computes exact night count and rejects invalid date ranges', () => {
  assert.equal(calculateNights('2026-12-10', '2026-12-13'), 3);
  assert.equal(calculateNights('2026-12-10', '2026-12-10'), 0);
  assert.equal(calculateNights('2026-12-15', '2026-12-10'), 0);
});

test('calculateBookingPricing accurately applies extra charges, discount, VAT, service charge, and payment status', () => {
  const result = calculateBookingPricing({
    roomRateETB: 4000,
    nights: 2,
    additionalCharges: [
      {
        id: 'c1',
        description: 'Airport Shuttle',
        category: 'Transport',
        quantity: 1,
        unitPriceETB: 1000,
        totalETB: 1000,
        addedBy: 'Cashier',
        addedAt: '2026-12-01T10:00:00Z',
      },
    ],
    discountETB: 1000,
    vatRatePercent: 15,
    serviceChargePercent: 10,
    paidAmountETB: 5000,
  });

  // roomSubtotal = 8000, extra = 1000, gross = 9000, net = 8000
  // serviceCharge = 800, tax = 1200, total = 10000, balance = 5000
  assert.equal(result.roomSubtotalETB, 8000);
  assert.equal(result.extraChargesTotalETB, 1000);
  assert.equal(result.serviceChargeETB, 800);
  assert.equal(result.taxETB, 1200);
  assert.equal(result.totalAmountETB, 10000);
  assert.equal(result.balanceDueETB, 5000);
  assert.equal(result.paymentStatus, 'partial');
});

test('isDateOverlap detects overlapping vs back-to-back check-out/check-in dates', () => {
  // Overlapping stays
  assert.equal(isDateOverlap('2026-12-10', '2026-12-14', '2026-12-12', '2026-12-15'), true);
  // Same-day turnover (checkout Dec 14, checkin Dec 14) is valid, not overlapping
  assert.equal(isDateOverlap('2026-12-10', '2026-12-14', '2026-12-14', '2026-12-16'), false);
});

test('findAvailableRoomForDates prevents double booking and skips maintenance rooms', () => {
  const rooms: RoomUnit[] = [
    { id: 'r1', roomNumber: '101', floor: 1, categoryId: 'standard-single', status: 'maintenance', hasBalcony: false },
    { id: 'r2', roomNumber: '102', floor: 1, categoryId: 'standard-single', status: 'available', hasBalcony: false },
    { id: 'r3', roomNumber: '103', floor: 1, categoryId: 'standard-single', status: 'available', hasBalcony: true },
  ];

  const bookings: Booking[] = [
    {
      id: 'b1',
      reference: 'SMY-1001-AAA',
      guestName: 'Test Guest',
      guestEmail: 'guest@example.com',
      guestPhone: '+251911000000',
      nationality: 'Ethiopia',
      categoryId: 'standard-single',
      roomId: 'r2',
      roomNumber: '102',
      checkInDate: '2026-12-10',
      checkOutDate: '2026-12-13',
      nights: 3,
      adults: 1,
      children: 0,
      roomRateETB: 3200,
      roomSubtotalETB: 9600,
      additionalCharges: [],
      extraChargesTotalETB: 0,
      discountETB: 0,
      taxETB: 1440,
      serviceChargeETB: 960,
      totalAmountETB: 12000,
      paidAmountETB: 0,
      balanceDueETB: 12000,
      status: 'confirmed',
      paymentStatus: 'unpaid',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
  ];

  const assigned = findAvailableRoomForDates(rooms, bookings, 'standard-single', '2026-12-11', '2026-12-12');
  assert.equal(assigned?.id, 'r3');
});

test('canCancelBooking enforces check-in status and notice period policy', () => {
  const now = new Date('2026-12-10T10:00:00Z');
  assert.equal(canCancelBooking({ status: 'confirmed', checkInDate: '2026-12-15' }, 24, now).allowed, true);
  assert.equal(canCancelBooking({ status: 'confirmed', checkInDate: '2026-12-10' }, 24, now).allowed, false);
  assert.equal(canCancelBooking({ status: 'checked_in', checkInDate: '2026-12-15' }, 24, now).allowed, false);
});

test('calculateOccupancyRate excludes maintenance rooms and calculates percentage', () => {
  const rooms: RoomUnit[] = [
    { id: 'r1', roomNumber: '101', floor: 1, categoryId: 'standard-single', status: 'occupied', hasBalcony: false },
    { id: 'r2', roomNumber: '102', floor: 1, categoryId: 'standard-single', status: 'reserved', hasBalcony: false },
    { id: 'r3', roomNumber: '103', floor: 1, categoryId: 'standard-single', status: 'available', hasBalcony: false },
    { id: 'r4', roomNumber: '104', floor: 1, categoryId: 'standard-single', status: 'cleaning', hasBalcony: false },
    { id: 'r5', roomNumber: '105', floor: 1, categoryId: 'standard-single', status: 'maintenance', hasBalcony: false },
  ];
  // 2 active out of 4 operational rooms = 50%
  assert.equal(calculateOccupancyRate(rooms), 50);
});

test('hasRoleAccess enforces strict role membership', () => {
  assert.equal(hasRoleAccess('admin', ['admin']), true);
  assert.equal(hasRoleAccess('cashier', ['admin', 'manager']), false);
  assert.equal(hasRoleAccess('manager', ['manager', 'admin']), true);
  assert.equal(hasRoleAccess(undefined, ['guest']), false);
});
