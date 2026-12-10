import fs from 'node:fs';
import path from 'node:path';
import type {
  ActivityLog,
  AppNotification,
  DatabaseState,
  UserProfile,
  UserRole,
} from '../src/types/index.ts';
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
} from '../src/data/initialData.ts';
import { hashPassword } from './auth.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'sumeya-hms.json');

function createSeedState(): DatabaseState {
  const defaultDemoPass = process.env.DEMO_USER_PASSCODE || 'Sumeya@2026';

  const users: (UserProfile & { passwordHash: string })[] = [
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
      createdAt: new Date(Date.now() - 86400000 * 90).toISOString(),
      passwordHash: hashPassword(process.env.DEMO_ADMIN_PASSCODE || defaultDemoPass),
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
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
      passwordHash: hashPassword(process.env.DEMO_MANAGER_PASSCODE || defaultDemoPass),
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
      createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
      passwordHash: hashPassword(process.env.DEMO_CASHIER_PASSCODE || defaultDemoPass),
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
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      passwordHash: hashPassword(process.env.DEMO_GUEST_PASSCODE || defaultDemoPass),
    },
  ];

  return {
    categories: structuredClone(INITIAL_CATEGORIES),
    rooms: structuredClone(INITIAL_ROOMS),
    users,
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

let cachedState: DatabaseState | null = null;

export function loadDatabase(): DatabaseState {
  if (cachedState) return cachedState;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      if (
        raw.includes('/src/assets/images/') ||
        raw.includes('Welcome to Our Hotel Management Experience') ||
        raw.includes('System Administrator')
      ) {
        const parsed = JSON.parse(raw) as DatabaseState;
        parsed.categories = structuredClone(INITIAL_CATEGORIES);
        parsed.services = structuredClone(INITIAL_SERVICES);
        parsed.menu = structuredClone(INITIAL_MENU);
        parsed.cms = structuredClone(INITIAL_CMS);
        parsed.settings = structuredClone(INITIAL_SETTINGS);
        cachedState = parsed;
        saveDatabase(cachedState);
        return cachedState;
      }
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.rooms)) {
        cachedState = parsed;
        return cachedState;
      }
    }
  } catch (err) {
    console.warn('Rebuilding Sumeya HMS store due to initialization issue:', err);
  }
  cachedState = createSeedState();
  saveDatabase(cachedState);
  return cachedState;
}

export function saveDatabase(state: DatabaseState): void {
  cachedState = state;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_FILE);
}

export function sanitizeUser(user: UserProfile & { passwordHash?: string }): UserProfile {
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

export function appendActivityLog(
  db: DatabaseState,
  entry: Omit<ActivityLog, 'id' | 'createdAt'>
): void {
  const newLog: ActivityLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  db.activityLogs.unshift(newLog);
  if (db.activityLogs.length > 250) {
    db.activityLogs.length = 250;
  }
}

export function appendNotification(
  db: DatabaseState,
  entry: {
    targetRoles: UserRole[];
    targetUserId?: string;
    title: string;
    message: string;
    category: AppNotification['category'];
  }
): void {
  const notif: AppNotification = {
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    targetRoles: entry.targetRoles,
    targetUserId: entry.targetUserId,
    title: entry.title,
    message: entry.message,
    category: entry.category,
    readByUserIds: [],
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(notif);
  if (db.notifications.length > 100) {
    db.notifications.length = 100;
  }
}
