import type {
  Booking,
  BookingChargeItem,
  RoomCategoryId,
  RoomUnit,
  UserRole,
} from '../types/index.ts';

export function calculateNights(checkInDate: string, checkOutDate: string): number {
  if (!checkInDate || !checkOutDate) return 0;
  const start = new Date(`${checkInDate}T00:00:00Z`).getTime();
  const end = new Date(`${checkOutDate}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function isValidDateRange(checkInDate: string, checkOutDate: string): boolean {
  return calculateNights(checkInDate, checkOutDate) >= 1;
}

export interface PricingBreakdownInput {
  roomRateETB: number;
  nights: number;
  additionalCharges: BookingChargeItem[];
  discountETB: number;
  vatRatePercent: number;
  serviceChargePercent: number;
  paidAmountETB: number;
}

export interface PricingBreakdownResult {
  roomSubtotalETB: number;
  extraChargesTotalETB: number;
  taxETB: number;
  serviceChargeETB: number;
  totalAmountETB: number;
  balanceDueETB: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
}

export function calculateBookingPricing(input: PricingBreakdownInput): PricingBreakdownResult {
  const safeNights = Math.max(1, Math.round(input.nights));
  const safeRate = Math.max(0, input.roomRateETB);
  const roomSubtotalETB = Math.round(safeRate * safeNights);
  const extraChargesTotalETB = Math.round(
    (input.additionalCharges || []).reduce((sum, item) => sum + Math.max(0, item.totalETB), 0)
  );
  const grossSubtotal = roomSubtotalETB + extraChargesTotalETB;
  const safeDiscount = Math.min(grossSubtotal, Math.max(0, Math.round(input.discountETB || 0)));
  const netTaxable = Math.max(0, grossSubtotal - safeDiscount);
  const serviceChargeETB = Math.round(netTaxable * (Math.max(0, input.serviceChargePercent) / 100));
  const taxETB = Math.round(netTaxable * (Math.max(0, input.vatRatePercent) / 100));
  const totalAmountETB = netTaxable + serviceChargeETB + taxETB;
  const paid = Math.max(0, Math.round(input.paidAmountETB || 0));
  const balanceDueETB = Math.max(0, totalAmountETB - paid);

  let paymentStatus: 'unpaid' | 'partial' | 'paid' = 'unpaid';
  if (totalAmountETB > 0 && balanceDueETB === 0) {
    paymentStatus = 'paid';
  } else if (paid > 0 && balanceDueETB > 0) {
    paymentStatus = 'partial';
  }

  return {
    roomSubtotalETB,
    extraChargesTotalETB,
    taxETB,
    serviceChargeETB,
    totalAmountETB,
    balanceDueETB,
    paymentStatus,
  };
}

export function isDateOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  if (!startA || !endA || !startB || !endB) return false;
  return startA < endB && endA > startB;
}

export function isRoomAvailableForDates(
  room: RoomUnit,
  bookings: Booking[],
  checkInDate: string,
  checkOutDate: string,
  ignoreBookingId?: string
): boolean {
  if (room.status === 'maintenance') return false;
  if (!isValidDateRange(checkInDate, checkOutDate)) return false;

  const hasConflict = bookings.some((booking) => {
    if (ignoreBookingId && booking.id === ignoreBookingId) return false;
    if (booking.roomId !== room.id) return false;
    if (booking.status === 'cancelled' || booking.status === 'checked_out') return false;
    return isDateOverlap(checkInDate, checkOutDate, booking.checkInDate, booking.checkOutDate);
  });

  return !hasConflict;
}

export function findAvailableRoomForDates(
  rooms: RoomUnit[],
  bookings: Booking[],
  categoryId: RoomCategoryId,
  checkInDate: string,
  checkOutDate: string,
  preferBalcony?: boolean
): RoomUnit | null {
  const candidates = rooms.filter(
    (room) =>
      room.categoryId === categoryId &&
      isRoomAvailableForDates(room, bookings, checkInDate, checkOutDate)
  );
  if (candidates.length === 0) return null;
  if (preferBalcony) {
    const balconyMatch = candidates.find((room) => room.hasBalcony);
    if (balconyMatch) return balconyMatch;
  }
  return candidates[0];
}

export function canCancelBooking(
  booking: Pick<Booking, 'status' | 'checkInDate'>,
  hoursBeforePolicy: number,
  nowDate: Date = new Date()
): { allowed: boolean; reason?: string } {
  if (booking.status === 'cancelled') {
    return { allowed: false, reason: 'Booking is already cancelled.' };
  }
  if (booking.status === 'checked_in' || booking.status === 'checked_out') {
    return { allowed: false, reason: 'Cannot cancel after check-in.' };
  }
  const checkInTimestamp = new Date(`${booking.checkInDate}T14:00:00Z`).getTime();
  const diffHours = (checkInTimestamp - nowDate.getTime()) / (1000 * 60 * 60);
  if (diffHours < hoursBeforePolicy) {
    return {
      allowed: false,
      reason: `Free online cancellation requires at least ${hoursBeforePolicy} hours notice before 2:00 PM check-in.`,
    };
  }
  return { allowed: true };
}

export function calculateOccupancyRate(rooms: RoomUnit[]): number {
  const operationalRooms = rooms.filter((r) => r.status !== 'maintenance');
  if (operationalRooms.length === 0) return 0;
  const activeCount = operationalRooms.filter(
    (r) => r.status === 'occupied' || r.status === 'reserved'
  ).length;
  return Math.round((activeCount / operationalRooms.length) * 100);
}

export function generateBookingReference(existingCount: number): string {
  const suffix = String(1001 + existingCount).padStart(4, '0');
  const randomCode = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `SMY-${suffix}-${randomCode}`;
}

export function formatBirr(amount: number): string {
  return `ETB ${Math.round(amount).toLocaleString('en-US')}`;
}

export function hasRoleAccess(userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}
