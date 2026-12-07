# QueueLess – Smart Token Management for Small Businesses

QueueLess is a production-grade, multi-tenant digital queue and token management web application designed for small businesses such as barbershops & salons, dental & health clinics, electronics repair labs, and public service desks.

It replaces physical, crowded waiting rooms with a transparent digital queue. Customers join queues online, receive live sequential tokens, track their position and dynamic waiting time in real time via WebSockets, and submit verified feedback after service completion. Business owners and staff manage counter operations, call next waiting tokens, inspect throughput analytics, and customize service menus through isolated role-based dashboards.

---

## 🚀 Key Highlights & Architectural Features

- **True Multi-Tenant Isolation**: Every business functions as an independent tenant with its own services, counter staff, sequential daily token numbering, analytics, settings, and feedback. Backend middleware (`tenantEnforce`) strictly forbids cross-tenant access.
- **Real-Time Bidirectional Updates (Socket.IO)**: Live room broadcasts (`business_{id}`, `token_{id}`, and `user_{id}`) immediately synchronize counter calls, status transitions, position increments, and in-app alerts without page refreshes.
- **Dynamic Waiting Time Engine**: Wait times are calculated in real time using the formula:
  $$\text{WaitTime} = (\text{CustomersAhead} \times \text{ServiceDuration}) + \text{RemainingActiveServingOffset}$$
- **Role-Based Access Control (RBAC)**: Distinct permissions and custom interfaces for **Customer**, **Business Owner**, **Staff**, and **Platform Admin**.
- **Verified Review Policy**: Star ratings and feedback can only be submitted for completed tokens, preventing fake or duplicate reviews.
- **Zero External Dependencies Required**: Comes with an embedded MongoDB memory engine fallback that initializes with pre-populated demo records if a local MongoDB service is not present.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, React Router DOM 6, Axios, Lucide React, Socket.IO Client, CSS Design System |
| **Backend** | Node.js (ES Modules), Express.js, Socket.IO, Morgan, CORS, Dotenv |
| **Database** | MongoDB, Mongoose ODM, Embedded MongoDB Memory Server fallback |
| **Security & Auth** | JSON Web Tokens (JWT), Bcrypt password hashing, Tenant-enforcing middleware |

---

## 👥 User Roles & Permissions Matrix

| Capability | Customer | Staff Member | Business Owner | Platform Admin |
|---|:---:|:---:|:---:|:---:|
| Browse Business Directory & Active Queues | ✅ | ✅ | ✅ | ✅ |
| Join Queue & Receive Digital Token | ✅ | ❌ | ❌ | ❌ |
| Live Token Position & Wait Tracker | ✅ | ❌ | ❌ | ❌ |
| Call Next Customer at Counter | ❌ | ✅ (Assigned) | ✅ (Own) | ✅ (Any) |
| Start Serving / Mark Completed / Skip / Cancel | ❌ | ✅ (Assigned) | ✅ (Own) | ✅ (Any) |
| Pause / Resume Business Queue | ❌ | ✅ (Assigned) | ✅ (Own) | ✅ (Any) |
| Manage Services, Pricing & Durations | ❌ | ❌ | ✅ (Own) | ✅ |
| Manage Staff Counter Logins | ❌ | ❌ | ✅ (Own) | ✅ |
| View Business Analytics & Peak Hours | ❌ | ❌ | ✅ (Own) | ✅ |
| Submit Verified Service Feedback | ✅ (Own Token) | ❌ | ❌ | ❌ |
| Suspend / Activate Business Tenants | ❌ | ❌ | ❌ | ✅ |
| View System-Wide Platform Metrics | ❌ | ❌ | ❌ | ✅ |

---

## 🔑 Pre-Seeded Demo Accounts (Development & Evaluation)

All accounts share the default development password: **`Password123!`**

You can also use the interactive **"Demo Accounts"** button in the top navigation bar of the application for instant 1-click sign in as any role.

| Role | Name | Email | Associated Business / Scope |
|---|---|---|---|
| **Customer** | Jordan Reed | `customer@queueless.com` | Has active token `UG-006` in queue |
| **Business Owner** | Marcus Sterling | `barber.owner@queueless.com` | Urban Groom Barbershop & Spa |
| **Staff Stylist** | Elena Rossi | `barber.staff@queueless.com` | Urban Groom Barbershop & Spa |
| **Business Owner** | Dr. Sarah Chen, DDS | `clinic.owner@queueless.com` | Apex Dental Care & Wellness |
| **Staff Nurse** | David Miller | `clinic.staff@queueless.com` | Apex Dental Care & Wellness |
| **Business Owner** | James Kowalski | `repair.owner@queueless.com` | QuickFix Electronics & Gadget Lab |
| **Staff Tech** | Ravi Patel | `repair.staff@queueless.com` | QuickFix Electronics & Gadget Lab |
| **Platform Admin** | Alex Vance | `admin@queueless.com` | System-Wide Platform Administration |

---

## 📦 Project Directory Structure

```text
QueueLess/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── common/         # Navbar, Footer, Modal, Badges, DemoModal, Notifications
│   │   │   └── layout/         # DashboardLayout (Sidebar & Topbar)
│   │   ├── context/            # AuthContext & NotificationContext
│   │   ├── pages/              # Application Pages
│   │   │   ├── public/         # Home, Directory, Business Details, Login, Register, About
│   │   │   ├── customer/       # CustomerDashboard, MyTokens, LiveTokenTrack, Profile
│   │   │   ├── business/       # Dashboard, QueueManager, Services, Staff, Analytics, etc.
│   │   │   ├── staff/          # StaffDashboard
│   │   │   └── admin/          # AdminDashboard, Businesses, Users
│   │   ├── routes/             # AppRoutes & ProtectedRoute (RBAC Guard)
│   │   ├── services/           # Axios API client & Socket.IO client
│   │   └── styles/             # Modular CSS Design System
│   ├── index.html
│   └── vite.config.js
├── server/                     # Express + Node.js Backend
│   ├── src/
│   │   ├── config/             # Database connection & memory fallback
│   │   ├── controllers/        # Auth, Business, Service, Token, Analytics, Feedback, etc.
│   │   ├── middleware/         # JWT Auth, Role Authorization, Tenant Isolation, Error Handler
│   │   ├── models/             # Mongoose schemas: User, Business, Service, Token, Feedback, Notification
│   │   ├── routes/             # REST API routes
│   │   ├── sockets/            # Socket.IO room manager & event emitters
│   │   ├── app.js              # Express app setup & route mounting
│   │   ├── server.js           # HTTP + Socket.IO server listener
│   │   └── seed.js             # Seed database script with realistic demo records
│   └── package.json
├── package.json                # Root orchestration package
└── README.md
```

---

## ⚡ Quick Start & Running Locally

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Start the Backend Server

```bash
cd server
npm start
```
The server will start on `http://localhost:5000`. If you do not have a standalone MongoDB service running locally, it automatically initializes an embedded memory database and seeds the realistic demo data.

### 2. Start the Frontend Client

In a separate terminal window:
```bash
cd client
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 📡 REST API Reference Summary

### Authentication (`/api/auth`)
- `POST /api/auth/register-customer`: Register a customer account
- `POST /api/auth/register-business`: Register an owner account + business profile
- `POST /api/auth/login`: Authenticate and receive JWT token
- `GET /api/auth/me`: Get current logged-in user and business details
- `PUT /api/auth/profile`: Update user profile details

### Businesses (`/api/businesses`)
- `GET /api/businesses`: Public business directory with search and category filters
- `GET /api/businesses/:id`: Get full business details, services, and live queue status
- `PUT /api/businesses/:id`: Update business profile (Owner/Admin)
- `PUT /api/businesses/:id/queue-status`: Toggle queue status (`ACTIVE`, `PAUSED`, `CLOSED`)

### Services (`/api/services`)
- `GET /api/services?businessId=:id`: Get services for a business
- `POST /api/services`: Create a new service (Owner/Admin)
- `PUT /api/services/:id`: Update service details (Owner/Admin)
- `DELETE /api/services/:id`: Remove a service (Owner/Admin)

### Tokens & Queue (`/api/tokens`)
- `POST /api/tokens/join`: Customer joins queue and receives digital token
- `GET /api/tokens/my-tokens`: Get active and historical customer tokens
- `GET /api/tokens/:id`: Get single token details with dynamic queue position
- `GET /api/tokens/business/queue`: Get live business queue for dashboard (Staff/Owner)
- `POST /api/tokens/call-next`: Call next waiting customer into `SERVING` status
- `PUT /api/tokens/:id/serving`: Explicitly start serving token
- `PUT /api/tokens/:id/complete`: Mark token as `COMPLETED`
- `PUT /api/tokens/:id/skip`: Mark token as `SKIPPED`
- `PUT /api/tokens/:id/cancel`: Cancel token with reason

### Analytics (`/api/analytics`)
- `GET /api/analytics/business`: Multi-tenant business metrics, hourly traffic & peaks
- `GET /api/analytics/platform`: Platform-wide admin stats

### Feedback (`/api/feedback`)
- `POST /api/feedback`: Submit 1-5 star review for a completed token
- `GET /api/feedback?businessId=:id`: Retrieve business reviews

---

## 🔌 Socket.IO Real-Time Events

| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `join_business_queue` | Client -> Server | `businessId` | Joins room `business_{id}` to listen for queue shifts |
| `join_token_track` | Client -> Server | `tokenId` | Joins room `token_{id}` for individual tracking updates |
| `join_user_notifications` | Client -> Server | `userId` | Joins room `user_{id}` for personal alerts |
| `queue_updated` | Server -> Room | `{ type, businessId, ... }` | Fired when tokens are added, called, or completed |
| `token_status_changed` | Server -> Room | `{ status, tokenNumber }` | Fired to update customer progress in real-time |
| `new_notification` | Server -> Room | `{ title, message, ... }` | In-app notification toast alert for customer |
