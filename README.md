# Hotel Management System

A complete, production-ready hotel management system built with React.js, Node.js, Express, PostgreSQL, and Prisma ORM.

## Features

### Authentication & Authorization
- JWT Authentication with Refresh Tokens
- 10 Role-based access control (Super Admin, Hotel Manager, Receptionist, Cashier, Housekeeping, Restaurant Manager, Chef, Waiter, Accountant, Customer)
- Forgot Password & Reset Password
- Profile Management with Avatar Upload
- Password Change

### Dashboard
- Real-time statistics cards
- Monthly revenue charts (Area Chart)
- Room type distribution (Pie Chart)
- Recent activities feed
- Notifications panel
- Occupancy overview

### Room Management
- Room CRUD with images
- Room Types management
- Amenities configuration
- Seasonal pricing
- QR Code generation
- Room status tracking (Available, Occupied, Maintenance, Reserved, Cleaning)
- Floor-wise organization
- Grid and List views

### Booking Management
- Online, Walk-in, and Advance bookings
- Booking calendar view
- Check-in / Check-out processing
- Booking status workflow (Pending -> Confirmed -> Checked In -> Checked Out)
- Auto-calculate total amount
- Booking notes and history

### Customer Management
- Customer profiles with photo
- Passport / National ID / Driver's License
- Emergency contacts
- Loyalty points system
- VIP and Blacklist management
- Booking history

### Housekeeping
- Cleaning schedules
- Room inspection tracking
- Laundry management
- Maintenance requests
- Staff assignment
- Priority levels (Low, Medium, High, Urgent)
- Task status tracking (Pending, In Progress, Completed)

### Staff Management
- Employee profiles
- Department organization
- Attendance tracking (Present, Absent, Late, Half Day, On Leave)
- Shift management
- Role-based access

### Payroll
- Salary processing
- Bonus and deductions
- Tax calculations
- Payslip generation (PDF)

### Restaurant Management
- Menu categories and items
- Kitchen order management
- Dining table management
- Order status tracking (Pending -> Preparing -> Served -> Completed)

### Inventory Management
- Stock tracking
- Purchase orders
- Supplier management
- Low stock alerts
- Barcode support
- Stock transactions (IN / OUT / Adjustment)

### Finance
- Income tracking
- Expense management
- Revenue reports
- Profit/loss analysis
- Invoice generation (PDF)

### Payment Processing
- Multiple payment methods (Cash, Credit Card, Debit Card, Mobile Money, Bank Transfer, PayPal, Stripe)
- Partial payments
- Payment history
- Refund processing

### Reports
- Daily, Weekly, Monthly, Yearly reports
- Occupancy reports
- Revenue reports
- Guest reports
- Inventory reports
- Staff reports
- Expense reports
- Restaurant reports

### Notifications
- In-app notifications
- Email notifications
- Booking confirmations
- Payment reminders
- Cleaning reminders

### Settings
- Hotel information
- Branches management
- Tax and currency settings
- Email configuration
- Invoice configuration
- Theme settings (Dark Mode)

### Audit Logs
- Complete action tracking
- User activity monitoring
- Data change history

## Tech Stack

### Frontend
- React.js 19 with Vite
- React Router DOM v7
- Tailwind CSS v4
- Axios
- Recharts
- Lucide React Icons

### Backend
- Node.js with Express.js 5
- PostgreSQL 16
- Prisma ORM 6
- JWT Authentication
- Bcrypt Password Hashing
- Multer (File Uploads)
- PDFKit (Invoice/Payslip Generation)
- Winston (Logging)
- Cloudinary (Cloud Storage)
- Nodemailer (Email)
- QRCode (QR Code Generation)
- Helmet (Security Headers)
- Express Rate Limiting

### DevOps
- Docker & Docker Compose
- Nginx (Reverse Proxy)

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone the repository

```bash
git clone https://github.com/your-username/hotel-mngmnt.git
cd hotel-mngmnt
```

2. Install frontend dependencies

```bash
npm install
```

3. Install backend dependencies

```bash
cd server
npm install
cd ..
```

4. Set up environment variables

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Edit `server/.env` with your database credentials, JWT secrets, SMTP settings, and Cloudinary keys.

5. Run database migrations

```bash
cd server
npm run db:generate
npm run db:push
cd ..
```

6. Seed the database

```bash
cd server
npm run db:seed
cd ..
```

7. Start development servers

```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd server
npm run dev
```

### Docker Setup

**Development (database only):**

```bash
docker-compose up -d
```

**Production (all services):**

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

Access the app at `http://localhost`

## Default Login Credentials

| Role               | Email                     | Password       |
| ------------------ | ------------------------- | -------------- |
| Super Admin        | admin@hotel.com           | admin123       |
| Hotel Manager      | manager@hotel.com         | manager123     |
| Receptionist       | receptionist@hotel.com    | receptionist123|
| Cashier            | cashier@hotel.com         | cashier123     |
| Housekeeping       | housekeeping@hotel.com    | housekeeping123|
| Restaurant Manager | restaurant@hotel.com      | restaurant123  |
| Chef               | chef@hotel.com            | chef123        |
| Waiter             | waiter@hotel.com          | waiter123      |
| Accountant         | accountant@hotel.com      | accountant123  |
| Customer           | customer@hotel.com        | customer123    |

## Project Structure

```
hotel-mngmnt/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── api/
│   │   └── axios.js
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── billing/
│   │   ├── bookings/
│   │   ├── dashboard/
│   │   ├── finance/
│   │   ├── guests/
│   │   ├── housekeeping/
│   │   ├── inventory/
│   │   ├── layout/
│   │   ├── reports/
│   │   ├── restaurant/
│   │   ├── rooms/
│   │   ├── services/
│   │   ├── settings/
│   │   ├── staff/
│   │   ├── ui/
│   │   ├── ErrorBoundary.jsx
│   │   ├── Layout.jsx
│   │   ├── LoadingPage.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── Toast.jsx
│   ├── constants/
│   │   └── index.js
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── hooks/
│   │   ├── useDebounce.js
│   │   ├── useLocalStorage.js
│   │   └── usePagination.js
│   ├── pages/
│   │   ├── auth/
│   │   ├── billing/
│   │   ├── bookings/
│   │   ├── dashboard/
│   │   ├── finance/
│   │   ├── guests/
│   │   ├── housekeeping/
│   │   ├── inventory/
│   │   ├── reports/
│   │   ├── restaurant/
│   │   ├── rooms/
│   │   ├── services/
│   │   ├── settings/
│   │   ├── staff/
│   │   ├── AuditLogs.jsx
│   │   ├── Billing.jsx
│   │   ├── BookingDetail.jsx
│   │   ├── Bookings.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Departments.jsx
│   │   ├── Expenses.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── GuestDetail.jsx
│   │   ├── Guests.jsx
│   │   ├── Housekeeping.jsx
│   │   ├── Inventory.jsx
│   │   ├── InvoiceDetail.jsx
│   │   ├── Invoices.jsx
│   │   ├── Login.jsx
│   │   ├── NotFound.jsx
│   │   ├── Payments.jsx
│   │   ├── Reports.jsx
│   │   ├── ResetPassword.jsx
│   │   ├── Restaurant.jsx
│   │   ├── Revenue.jsx
│   │   ├── RoomDetail.jsx
│   │   ├── Rooms.jsx
│   │   ├── RoomTypes.jsx
│   │   ├── Services.jsx
│   │   ├── Settings.jsx
│   │   ├── Staff.jsx
│   │   └── Suppliers.jsx
│   ├── services/
│   │   ├── attendanceService.js
│   │   ├── auditLogService.js
│   │   ├── authService.js
│   │   ├── bookingService.js
│   │   ├── customerService.js
│   │   ├── dashboardService.js
│   │   ├── departmentService.js
│   │   ├── employeeService.js
│   │   ├── expenseService.js
│   │   ├── housekeepingService.js
│   │   ├── inventoryService.js
│   │   ├── invoiceService.js
│   │   ├── notificationService.js
│   │   ├── paymentService.js
│   │   ├── payrollService.js
│   │   ├── reportService.js
│   │   ├── restaurantService.js
│   │   ├── revenueService.js
│   │   ├── roomService.js
│   │   ├── roomTypeService.js
│   │   ├── settingService.js
│   │   ├── settingsService.js
│   │   └── supplierService.js
│   ├── styles/
│   ├── utils/
│   │   ├── api.js
│   │   └── helpers.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── schema.sql
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── guestController.js
│   │   ├── paymentController.js
│   │   ├── roomController.js
│   │   └── serviceController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validate.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── bookings.js
│   │   ├── guests.js
│   │   ├── payments.js
│   │   ├── rooms.js
│   │   └── services.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── environment.js
│   │   ├── controllers/
│   │   │   ├── attendanceController.js
│   │   │   ├── auditLogController.js
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── customerController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── departmentController.js
│   │   │   ├── employeeController.js
│   │   │   ├── expenseController.js
│   │   │   ├── housekeepingController.js
│   │   │   ├── inventoryController.js
│   │   │   ├── invoiceController.js
│   │   │   ├── notificationController.js
│   │   │   ├── paymentController.js
│   │   │   ├── payrollController.js
│   │   │   ├── reportController.js
│   │   │   ├── restaurantController.js
│   │   │   ├── revenueController.js
│   │   │   ├── roomController.js
│   │   │   ├── roomTypeController.js
│   │   │   ├── settingController.js
│   │   │   └── supplierController.js
│   │   ├── emails/
│   │   ├── logs/
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   ├── upload.js
│   │   │   └── validate.js
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── repositories/
│   │   │   ├── attendanceRepository.js
│   │   │   ├── auditLogRepository.js
│   │   │   ├── bookingRepository.js
│   │   │   ├── customerRepository.js
│   │   │   ├── departmentRepository.js
│   │   │   ├── employeeRepository.js
│   │   │   ├── expenseRepository.js
│   │   │   ├── hotelRepository.js
│   │   │   ├── housekeepingRepository.js
│   │   │   ├── inventoryRepository.js
│   │   │   ├── invoiceRepository.js
│   │   │   ├── notificationRepository.js
│   │   │   ├── paymentRepository.js
│   │   │   ├── payrollRepository.js
│   │   │   ├── restaurantRepository.js
│   │   │   ├── revenueRepository.js
│   │   │   ├── roomRepository.js
│   │   │   ├── roomTypeRepository.js
│   │   │   ├── settingRepository.js
│   │   │   ├── supplierRepository.js
│   │   │   └── userRepository.js
│   │   ├── routes/
│   │   │   ├── attendanceRoutes.js
│   │   │   ├── auditLogRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── customerRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── departmentRoutes.js
│   │   │   ├── employeeRoutes.js
│   │   │   ├── expenseRoutes.js
│   │   │   ├── housekeepingRoutes.js
│   │   │   ├── inventoryRoutes.js
│   │   │   ├── invoiceRoutes.js
│   │   │   ├── notificationRoutes.js
│   │   │   ├── paymentRoutes.js
│   │   │   ├── payrollRoutes.js
│   │   │   ├── reportRoutes.js
│   │   │   ├── restaurantRoutes.js
│   │   │   ├── revenueRoutes.js
│   │   │   ├── roomRoutes.js
│   │   │   ├── roomTypeRoutes.js
│   │   │   ├── settingRoutes.js
│   │   │   └── supplierRoutes.js
│   │   ├── services/
│   │   │   ├── attendanceService.js
│   │   │   ├── auditLogService.js
│   │   │   ├── authService.js
│   │   │   ├── bookingService.js
│   │   │   ├── customerService.js
│   │   │   ├── dashboardService.js
│   │   │   ├── departmentService.js
│   │   │   ├── employeeService.js
│   │   │   ├── expenseService.js
│   │   │   ├── housekeepingService.js
│   │   │   ├── inventoryService.js
│   │   │   ├── invoiceService.js
│   │   │   ├── notificationService.js
│   │   │   ├── paymentService.js
│   │   │   ├── payrollService.js
│   │   │   ├── reportService.js
│   │   │   ├── restaurantService.js
│   │   │   ├── revenueService.js
│   │   │   ├── roomService.js
│   │   │   ├── roomTypeService.js
│   │   │   ├── settingService.js
│   │   │   └── supplierService.js
│   │   ├── uploads/
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   ├── pagination.js
│   │   │   └── response.js
│   │   ├── validators/
│   │   │   ├── authValidator.js
│   │   │   ├── bookingValidator.js
│   │   │   ├── customerValidator.js
│   │   │   ├── paymentValidator.js
│   │   │   └── roomValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── index.js
├── dist/
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── Dockerfile.server
├── docker-compose.yml
├── docker-compose.prod.yml
├── eslint.config.js
├── index.html
├── nginx.conf
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## API Documentation

All API endpoints are prefixed with `/api`.

### Auth

| Method | Endpoint                      | Description              | Auth Required |
| ------ | ----------------------------- | ------------------------ | ------------- |
| POST   | /api/auth/register            | Register a new user      | No            |
| POST   | /api/auth/login               | Login                    | No            |
| POST   | /api/auth/refresh-token       | Refresh access token     | No            |
| POST   | /api/auth/forgot-password     | Request password reset   | No            |
| POST   | /api/auth/reset-password      | Reset password           | No            |
| GET    | /api/auth/profile             | Get current user profile | Yes           |
| PUT    | /api/auth/profile             | Update profile           | Yes           |
| PUT    | /api/auth/change-password     | Change password          | Yes           |
| POST   | /api/auth/logout              | Logout                   | Yes           |

### Dashboard

| Method | Endpoint                        | Description                | Auth Required |
| ------ | ------------------------------- | -------------------------- | ------------- |
| GET    | /api/dashboard/stats            | Get dashboard statistics   | Yes           |
| GET    | /api/dashboard/monthly-revenue  | Get monthly revenue data   | Yes           |
| GET    | /api/dashboard/room-type-stats  | Get room type distribution | Yes           |
| GET    | /api/dashboard/recent-activity  | Get recent activities      | Yes           |
| GET    | /api/dashboard/notifications    | Get notifications          | Yes           |

### Rooms

| Method | Endpoint              | Description                    | Auth Required     |
| ------ | --------------------- | ------------------------------ | ----------------- |
| GET    | /api/rooms            | Get all rooms                  | Yes               |
| GET    | /api/rooms/stats      | Get room statistics            | Yes (Admin/Manager)|
| GET    | /api/rooms/:id        | Get room by ID                 | Yes               |
| POST   | /api/rooms            | Create a room                  | Yes (Admin/Manager)|
| PUT    | /api/rooms/:id        | Update a room                  | Yes (Admin/Manager)|
| DELETE | /api/rooms/:id        | Delete a room                  | Yes (Super Admin) |
| PATCH  | /api/rooms/:id/status | Update room status             | Yes (Admin/Manager/Receptionist)|

### Room Types

| Method | Endpoint              | Description              | Auth Required      |
| ------ | --------------------- | ------------------------ | ------------------ |
| GET    | /api/room-types       | Get all room types       | Yes (Admin/Manager)|
| GET    | /api/room-types/:id   | Get room type by ID      | Yes (Admin/Manager)|
| POST   | /api/room-types       | Create a room type       | Yes (Admin/Manager)|
| PUT    | /api/room-types/:id   | Update a room type       | Yes (Admin/Manager)|
| DELETE | /api/room-types/:id   | Delete a room type       | Yes (Admin/Manager)|

### Bookings

| Method | Endpoint                    | Description                 | Auth Required                        |
| ------ | --------------------------- | --------------------------- | ------------------------------------ |
| GET    | /api/bookings               | Get all bookings            | Yes                                  |
| GET    | /api/bookings/stats         | Get booking statistics      | Yes (Admin/Manager)                  |
| GET    | /api/bookings/:id           | Get booking by ID           | Yes                                  |
| POST   | /api/bookings               | Create a booking            | Yes (Admin/Manager/Receptionist)     |
| PATCH  | /api/bookings/:id/check-in  | Check in a booking          | Yes (Receptionist)                   |
| PATCH  | /api/bookings/:id/check-out | Check out a booking         | Yes (Receptionist/Cashier)           |
| PATCH  | /api/bookings/:id/cancel    | Cancel a booking            | Yes (Admin/Manager/Receptionist)     |

### Customers

| Method | Endpoint                | Description                 | Auth Required |
| ------ | ----------------------- | --------------------------- | ------------- |
| GET    | /api/customers          | Get all customers           | Yes           |
| GET    | /api/customers/:id      | Get customer by ID          | Yes           |
| GET    | /api/customers/:id/bookings | Get customer bookings   | Yes           |
| POST   | /api/customers          | Create a customer           | Yes           |
| PUT    | /api/customers/:id      | Update a customer           | Yes           |
| DELETE | /api/customers/:id      | Delete a customer           | Yes           |

### Payments

| Method | Endpoint                 | Description              | Auth Required                          |
| ------ | ------------------------ | ------------------------ | -------------------------------------- |
| GET    | /api/payments            | Get all payments         | Yes                                    |
| GET    | /api/payments/stats      | Get payment statistics   | Yes (Admin/Manager/Accountant)         |
| POST   | /api/payments            | Create a payment         | Yes (Receptionist/Cashier)             |
| PATCH  | /api/payments/:id/refund | Process a refund         | Yes (Super Admin/Cashier)              |

### Invoices

| Method | Endpoint               | Description              | Auth Required                              |
| ------ | ---------------------- | ------------------------ | ------------------------------------------ |
| GET    | /api/invoices          | Get all invoices         | Yes                                        |
| GET    | /api/invoices/:id      | Get invoice by ID        | Yes                                        |
| GET    | /api/invoices/:id/pdf  | Download invoice PDF     | Yes                                        |
| POST   | /api/invoices          | Create an invoice        | Yes (Admin/Manager/Receptionist/Cashier)   |
| PUT    | /api/invoices/:id      | Update an invoice        | Yes (Admin/Manager/Accountant)             |

### Employees

| Method | Endpoint            | Description              | Auth Required      |
| ------ | ------------------- | ------------------------ | ------------------ |
| GET    | /api/employees      | Get all employees        | Yes (Admin/Manager)|
| GET    | /api/employees/:id  | Get employee by ID       | Yes (Admin/Manager)|
| POST   | /api/employees      | Create an employee       | Yes (Admin/Manager)|
| PUT    | /api/employees/:id  | Update an employee       | Yes (Admin/Manager)|
| DELETE | /api/employees/:id  | Delete an employee       | Yes (Admin/Manager)|

### Departments

| Method | Endpoint              | Description              | Auth Required      |
| ------ | --------------------- | ------------------------ | ------------------ |
| GET    | /api/departments      | Get all departments      | Yes (Admin/Manager)|
| GET    | /api/departments/:id  | Get department by ID     | Yes (Admin/Manager)|
| POST   | /api/departments      | Create a department      | Yes (Admin/Manager)|
| PUT    | /api/departments/:id  | Update a department      | Yes (Admin/Manager)|
| DELETE | /api/departments/:id  | Delete a department      | Yes (Admin/Manager)|

### Attendance

| Method | Endpoint                | Description              | Auth Required      |
| ------ | ----------------------- | ------------------------ | ------------------ |
| GET    | /api/attendance         | Get all attendance       | Yes (Admin/Manager)|
| POST   | /api/attendance/check-in | Check in               | Yes                |
| POST   | /api/attendance/check-out| Check out              | Yes                |
| PUT    | /api/attendance/:id     | Update attendance        | Yes (Admin/Manager)|

### Payroll

| Method | Endpoint                   | Description              | Auth Required                   |
| ------ | -------------------------- | ------------------------ | ------------------------------- |
| GET    | /api/payroll               | Get all payroll records  | Yes (Admin/Manager/Accountant)  |
| POST   | /api/payroll/process       | Process payroll          | Yes (Super Admin/Accountant)    |
| PUT    | /api/payroll/:id           | Update payroll           | Yes (Super Admin/Accountant)    |
| GET    | /api/payroll/:id/payslip   | Download payslip PDF     | Yes                             |

### Housekeeping

| Method | Endpoint                   | Description              | Auth Required                    |
| ------ | -------------------------- | ------------------------ | -------------------------------- |
| GET    | /api/housekeeping          | Get all tasks            | Yes                              |
| GET    | /api/housekeeping/stats    | Get housekeeping stats   | Yes (Admin/Manager/Housekeeping) |
| POST   | /api/housekeeping          | Create a task            | Yes (Admin/Manager)              |
| PUT    | /api/housekeeping/:id      | Update a task            | Yes                              |
| PATCH  | /api/housekeeping/:id/assign | Assign a task          | Yes (Admin/Manager)              |
| PATCH  | /api/housekeeping/:id/complete | Complete a task       | Yes (Housekeeping)               |

### Restaurant

| Method | Endpoint                           | Description              | Auth Required                              |
| ------ | ---------------------------------- | ------------------------ | ------------------------------------------ |
| GET    | /api/restaurant/categories         | Get all categories       | Yes (Admin/Restaurant Manager)             |
| POST   | /api/restaurant/categories         | Create a category        | Yes (Admin/Restaurant Manager)             |
| PUT    | /api/restaurant/categories/:id     | Update a category        | Yes (Admin/Restaurant Manager)             |
| GET    | /api/restaurant/items              | Get all items            | Yes                                        |
| POST   | /api/restaurant/items              | Create an item           | Yes (Admin/Restaurant Manager/Chef)        |
| PUT    | /api/restaurant/items/:id          | Update an item           | Yes (Admin/Restaurant Manager)             |
| GET    | /api/restaurant/orders             | Get all orders           | Yes                                        |
| GET    | /api/restaurant/orders/:id         | Get order by ID          | Yes                                        |
| POST   | /api/restaurant/orders             | Create an order          | Yes (Receptionist/Waiter)                  |
| PATCH  | /api/restaurant/orders/:id/status  | Update order status      | Yes (Chef/Waiter/Restaurant Manager)       |

### Inventory

| Method | Endpoint                    | Description              | Auth Required      |
| ------ | --------------------------- | ------------------------ | ------------------ |
| GET    | /api/inventory/categories   | Get all categories       | Yes (Admin/Manager)|
| POST   | /api/inventory/categories   | Create a category        | Yes (Admin/Manager)|
| GET    | /api/inventory/items        | Get all items            | Yes (Admin/Manager)|
| POST   | /api/inventory/items        | Create an item           | Yes (Admin/Manager)|
| PUT    | /api/inventory/items/:id    | Update an item           | Yes (Admin/Manager)|
| POST   | /api/inventory/transactions | Record a transaction     | Yes (Admin/Manager)|
| GET    | /api/inventory/low-stock    | Get low stock items      | Yes (Admin/Manager)|

### Suppliers

| Method | Endpoint            | Description              | Auth Required                   |
| ------ | ------------------- | ------------------------ | ------------------------------- |
| GET    | /api/suppliers      | Get all suppliers        | Yes (Admin/Manager/Accountant)  |
| GET    | /api/suppliers/:id  | Get supplier by ID       | Yes (Admin/Manager/Accountant)  |
| POST   | /api/suppliers      | Create a supplier        | Yes (Admin/Manager/Accountant)  |
| PUT    | /api/suppliers/:id  | Update a supplier        | Yes (Admin/Manager/Accountant)  |
| DELETE | /api/suppliers/:id  | Delete a supplier        | Yes (Admin/Manager/Accountant)  |

### Expenses

| Method | Endpoint            | Description              | Auth Required                   |
| ------ | ------------------- | ------------------------ | ------------------------------- |
| GET    | /api/expenses       | Get all expenses         | Yes                             |
| GET    | /api/expenses/stats | Get expense statistics   | Yes (Admin/Manager/Accountant)  |
| POST   | /api/expenses       | Record an expense        | Yes (Admin/Manager/Accountant)  |

### Revenues

| Method | Endpoint            | Description              | Auth Required                   |
| ------ | ------------------- | ------------------------ | ------------------------------- |
| GET    | /api/revenues       | Get all revenues         | Yes                             |
| GET    | /api/revenues/stats | Get revenue statistics   | Yes (Admin/Manager/Accountant)  |
| POST   | /api/revenues       | Record a revenue         | Yes (Admin/Manager/Accountant)  |

### Reports

| Method | Endpoint              | Description              | Auth Required |
| ------ | --------------------- | ------------------------ | ------------- |
| GET    | /api/reports/daily    | Daily report             | Yes           |
| GET    | /api/reports/weekly   | Weekly report            | Yes           |
| GET    | /api/reports/monthly  | Monthly report           | Yes           |
| GET    | /api/reports/yearly   | Yearly report            | Yes           |
| GET    | /api/reports/occupancy| Occupancy report         | Yes           |
| GET    | /api/reports/revenue  | Revenue report           | Yes           |
| GET    | /api/reports/guests   | Guest report             | Yes           |
| GET    | /api/reports/inventory| Inventory report         | Yes           |
| GET    | /api/reports/staff    | Staff report             | Yes           |
| GET    | /api/reports/expenses | Expense report           | Yes           |
| GET    | /api/reports/restaurant| Restaurant report       | Yes           |

### Notifications

| Method | Endpoint                  | Description              | Auth Required              |
| ------ | ------------------------- | ------------------------ | -------------------------- |
| GET    | /api/notifications        | Get all notifications    | Yes                        |
| GET    | /api/notifications/unread-count | Get unread count   | Yes                        |
| POST   | /api/notifications        | Create a notification    | Yes (Admin/Manager)        |
| PATCH  | /api/notifications/:id/read | Mark as read           | Yes                        |
| PATCH  | /api/notifications/read-all | Mark all as read       | Yes                        |

### Settings

| Method | Endpoint              | Description              | Auth Required      |
| ------ | --------------------- | ------------------------ | ------------------ |
| GET    | /api/settings         | Get all settings         | Yes                |
| GET    | /api/settings/:category| Get settings by category| Yes                |
| PUT    | /api/settings         | Update settings          | Yes (Admin/Manager)|

### Audit Logs

| Method | Endpoint          | Description              | Auth Required      |
| ------ | ----------------- | ------------------------ | ------------------ |
| GET    | /api/audit-logs   | Get all audit logs       | Yes (Admin/Manager)|

## Environment Variables

### Frontend

| Variable      | Description               | Default  |
| ------------- | ------------------------- | -------- |
| VITE_API_URL  | Backend API base URL      | /api     |

### Backend

| Variable               | Description                        | Default                                        |
| ---------------------- | ---------------------------------- | ------------------------------------------------ |
| DATABASE_URL           | PostgreSQL connection string       | postgresql://postgres:postgres@localhost:5432/hotel_management |
| NODE_ENV               | Environment mode                   | development                                      |
| PORT                   | Server port                        | 5000                                             |
| JWT_SECRET             | JWT signing secret                 | (required)                                       |
| JWT_EXPIRES_IN         | Access token expiry                | 15m                                              |
| JWT_REFRESH_SECRET     | Refresh token signing secret       | (required)                                       |
| JWT_REFRESH_EXPIRES_IN | Refresh token expiry               | 7d                                               |
| CORS_ORIGIN            | Allowed CORS origin                | http://localhost:5173                            |
| SMTP_HOST              | SMTP server host                   | smtp.mailtrap.io                                 |
| SMTP_PORT              | SMTP server port                   | 587                                              |
| SMTP_USER              | SMTP username                      | (required)                                       |
| SMTP_PASS              | SMTP password                      | (required)                                       |
| SMTP_FROM              | Sender email address               | no-reply@hotel.com                              |
| CLOUDINARY_CLOUD_NAME  | Cloudinary cloud name              | (required)                                       |
| CLOUDINARY_API_KEY     | Cloudinary API key                 | (required)                                       |
| CLOUDINARY_API_SECRET  | Cloudinary API secret              | (required)                                       |
| UPLOAD_DIR             | Local upload directory             | uploads                                          |
| LOG_LEVEL              | Logging level                      | info                                             |
| BCRYPT_SALT_ROUNDS     | Bcrypt hash rounds                 | 12                                               |

## Database Schema

| Table                 | Description                          |
| --------------------- | ------------------------------------ |
| users                 | User accounts and authentication     |
| hotels                | Hotel information                    |
| branches              | Hotel branches                       |
| room_types            | Room type definitions                |
| rooms                 | Individual rooms                     |
| room_images           | Room images                         |
| amenities             | Room amenities catalog               |
| room_amenities        | Room-amenity relationships           |
| customers             | Customer profiles                    |
| bookings              | Reservation records                  |
| payments              | Payment transactions                 |
| invoices              | Billing invoices                     |
| invoice_items         | Invoice line items                   |
| expenses              | Expense records                      |
| revenues              | Revenue records                      |
| departments           | Staff departments                    |
| employees             | Employee profiles                    |
| attendance            | Attendance records                   |
| payroll               | Payroll processing records           |
| restaurant_categories | Restaurant menu categories           |
| restaurant_items      | Restaurant menu items                |
| restaurant_orders     | Restaurant orders                    |
| restaurant_order_items| Restaurant order line items          |
| dining_tables         | Dining table configurations          |
| inventory_categories  | Inventory categories                 |
| inventory_items       | Inventory items                      |
| stock_transactions    | Stock movement records               |
| suppliers             | Supplier information                 |
| purchases             | Purchase orders                      |
| purchase_items        | Purchase order line items            |
| housekeeping          | Housekeeping task records            |
| maintenance           | Maintenance request records          |
| notifications         | User notifications                   |
| audit_logs            | System audit trail                   |
| settings              | Application settings                 |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow the existing code conventions
- Use meaningful variable and function names
- Write clean, modular code
- Add comments for complex logic
- Test your changes before submitting

## License

This project is licensed under the MIT License.
