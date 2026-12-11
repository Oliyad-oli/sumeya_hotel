Sumeya Hotel Management System

A frontend-only hotel booking and management demo. Room inventory, reservations,
demo users, and sign-in sessions are stored in the browser's localStorage; no
application server or database is required.

Key Features

• Room Showcase & Online Reservations: Browse available rooms, amenities, and rates with instant booking capabilities.
• Front Desk & Guest Management: Manage check-ins, check-outs, room assignments, and active guest records.
• Dining & Hotel Services: Highlight on-site dining options, room service, and guest amenities.
• Role Dashboards: Guest, cashier, manager, and admin demo dashboards use local browser data.
• Responsive Interface: Optimized for desktop, tablet, and mobile devices.

Run Locally

Prerequisites: Node.js
1. Install dependencies:
```bash
npm install
```
2. Run the Vite frontend:
```bash
npm run dev
```

Build the static site for deployment:
```bash
npm run build
```

Vercel serves the static `dist` output and uses `vercel.json` to route page
refreshes back to the SPA entry point.

Demo sign-in (password for all accounts: `Sumeya@2026`):

| Role | Email |
| --- | --- |
| Guest | `guest@sumeyahotel.et` |
| Cashier | `cashier@sumeyahotel.et` |
| Manager | `manager@sumeyahotel.et` |
| Admin | `admin@sumeyahotel.et` |

This is a public demo, not a secure production booking system. Browser storage
is device-specific, can be edited by visitors, and is not shared or synchronized
between users. Do not store real credentials or rely on it for authoritative
availability, payments, or personal data.
