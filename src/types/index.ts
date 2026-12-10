export type SupportedLanguage = 'en' | 'am' | 'om';

export type PublicPage =
  | 'home'
  | 'rooms'
  | 'amenities'
  | 'restaurant'
  | 'explore'
  | 'about'
  | 'gallery'
  | 'contact';

export type UserRole = 'guest' | 'cashier' | 'manager' | 'admin';

export type RoomCategoryId = 'standard-single' | 'double-twin' | 'king-executive';

export type RoomStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

export type PaymentMethod =
  | 'Telebirr'
  | 'CBE Birr'
  | 'Bank Transfer'
  | 'Cash (ETB)'
  | 'Card / POS';

export type ServiceCategory =
  | 'Dining'
  | 'Leisure'
  | 'Business'
  | 'Wellness'
  | 'Connectivity'
  | 'Transport';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  role: UserRole;
  department?: string;
  active: boolean;
  loyaltyPoints: number;
  createdAt: string;
  lastLoginAt?: string;
}

export interface RoomCategory {
  id: RoomCategoryId;
  name: string;
  tagline: string;
  description: string;
  baseRateETB: number;
  maxGuests: number;
  sizeSqm: number;
  bedConfig: string;
  balconyIncluded: boolean;
  amenities: string[];
  image: string;
  gallery: string[];
  featured: boolean;
}

export interface RoomUnit {
  id: string;
  roomNumber: string;
  floor: number;
  categoryId: RoomCategoryId;
  status: RoomStatus;
  hasBalcony: boolean;
  notes?: string;
  lastCleanedAt?: string;
}

export interface BookingChargeItem {
  id: string;
  description: string;
  category: 'Room' | 'Dining' | 'Transport' | 'Wellness' | 'Laundry' | 'Business' | 'Other';
  quantity: number;
  unitPriceETB: number;
  totalETB: number;
  addedBy: string;
  addedAt: string;
}

export interface Booking {
  id: string;
  reference: string;
  userId?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  nationality: string;
  categoryId: RoomCategoryId;
  roomId: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  specialRequests?: string;
  promoCode?: string;
  roomRateETB: number;
  roomSubtotalETB: number;
  additionalCharges: BookingChargeItem[];
  extraChargesTotalETB: number;
  discountETB: number;
  taxETB: number;
  serviceChargeETB: number;
  totalAmountETB: number;
  paidAmountETB: number;
  balanceDueETB: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  checkedInAt?: string;
  checkedOutAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  bookingId: string;
  bookingReference: string;
  guestName: string;
  roomNumber: string;
  amountETB: number;
  method: PaymentMethod;
  transactionRef?: string;
  notes?: string;
  processedById: string;
  processedByName: string;
  createdAt: string;
}

export interface HotelService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  schedule: string;
  priceETB: number;
  complimentary: boolean;
  featured: boolean;
  image: string;
  active: boolean;
}

export interface PromotionalOffer {
  id: string;
  title: string;
  code: string;
  discountPercent: number;
  validUntil: string;
  categoryTag: string;
  description: string;
  active: boolean;
}

export interface GuestReview {
  id: string;
  userId?: string;
  guestName: string;
  guestLocation: string;
  roomCategoryName: string;
  rating: number;
  title: string;
  comment: string;
  status: 'published' | 'pending' | 'hidden';
  stayDate: string;
  createdAt: string;
  managerReply?: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  targetType: 'booking' | 'payment' | 'room' | 'user' | 'service' | 'review' | 'settings' | 'auth';
  targetId?: string;
  details: string;
  createdAt: string;
}

export interface RolePermissionConfig {
  role: UserRole;
  label: string;
  description: string;
  permissions: string[];
}

export interface SystemSettings {
  hotelName: string;
  tagline: string;
  address: string;
  receptionPhone: string;
  toursPhone: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  vatRatePercent: number;
  serviceChargePercent: number;
  cancellationHoursBefore: number;
  currencyLabel: string;
  smokeFreePolicy: string;
  maintenanceMode: boolean;
  rolePermissions: RolePermissionConfig[];
}

export interface WebsiteCMSContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutSummary: string;
  specialOfferBanner: string;
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  roomNumber: string;
  taskType: 'Turnover Clean' | 'Deep Clean' | 'Linen Refresh' | 'Inspection';
  assignedStaff: string;
  priority: 'normal' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  notes?: string;
  updatedAt: string;
}

export interface MaintenanceTicket {
  id: string;
  roomNumber: string;
  category: 'Plumbing' | 'Electrical' | 'HVAC' | 'Furniture' | 'Wi-Fi';
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  reportedBy: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Ethiopian Classics' | 'Breakfast' | 'Continental' | 'Beverages & Coffee';
  description: string;
  priceETB: number;
  dietary?: string;
  available: boolean;
  image: string;
}

export interface RestaurantOrder {
  id: string;
  orderNumber: string;
  guestName: string;
  roomNumber?: string;
  deliveryType: 'Room Service' | 'Restaurant Table';
  items: { itemId: string; name: string; quantity: number; unitPriceETB: number }[];
  totalETB: number;
  notes?: string;
  status: 'received' | 'preparing' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface TourInquiry {
  id: string;
  guestName: string;
  phoneOrEmail: string;
  tourTitle: string;
  preferredDate: string;
  guestsCount: number;
  notes?: string;
  status: 'new' | 'scheduled' | 'completed';
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'responded';
  createdAt: string;
}

export interface HotelExpense {
  id: string;
  date: string;
  category: 'Utilities' | 'Housekeeping Supplies' | 'Kitchen & F&B' | 'Staff Payroll' | 'Maintenance' | 'Marketing';
  description: string;
  amountETB: number;
  recordedBy: string;
}

export interface StaffPerformanceMetric {
  staffId: string;
  name: string;
  role: UserRole;
  department: string;
  tasksCompleted: number;
  transactionsProcessed: number;
  satisfactionScore: number;
  attendanceRate: number;
}

export interface AppNotification {
  id: string;
  targetRoles: UserRole[];
  targetUserId?: string;
  title: string;
  message: string;
  category: 'booking' | 'payment' | 'housekeeping' | 'review' | 'system';
  readByUserIds: string[];
  createdAt: string;
}

export interface DatabaseState {
  categories: RoomCategory[];
  rooms: RoomUnit[];
  users: (UserProfile & { passwordHash: string })[];
  bookings: Booking[];
  payments: PaymentRecord[];
  services: HotelService[];
  offers: PromotionalOffer[];
  reviews: GuestReview[];
  activityLogs: ActivityLog[];
  settings: SystemSettings;
  cms: WebsiteCMSContent;
  housekeeping: HousekeepingTask[];
  maintenance: MaintenanceTicket[];
  menu: MenuItem[];
  restaurantOrders: RestaurantOrder[];
  tourInquiries: TourInquiry[];
  contactInquiries: ContactInquiry[];
  expenses: HotelExpense[];
  staffMetrics: StaffPerformanceMetric[];
  notifications: AppNotification[];
}
