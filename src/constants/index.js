import {
  LayoutDashboard,
  BedDouble,
  Layers,
  CalendarCheck,
  Users,
  CreditCard,
  FileText,
  SprayCan,
  UserCog,
  Building2,
  UtensilsCrossed,
  Package,
  Truck,
  TrendingUp,
  BarChart3,
  Settings,
  ScrollText,
  ClipboardList,
  CircleDollarSign,
  ReceiptText,
  Wrench,
  ShoppingCart,
  User,
} from 'lucide-react';

export const ROLES = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'HOTEL_MANAGER', label: 'Hotel Manager' },
  { value: 'RECEPTIONIST', label: 'Receptionist' },
  { value: 'CASHIER', label: 'Cashier' },
  { value: 'HOUSEKEEPING', label: 'Housekeeping' },
  { value: 'RESTAURANT_MANAGER', label: 'Restaurant Manager' },
  { value: 'CHEF', label: 'Chef' },
  { value: 'WAITER', label: 'Waiter' },
  { value: 'ACCOUNTANT', label: 'Accountant' },
  { value: 'CUSTOMER', label: 'Customer' },
];

export const ROOM_STATUSES = [
  { value: 'AVAILABLE', label: 'Available', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'OCCUPIED', label: 'Occupied', color: 'bg-red-100 text-red-700' },
  { value: 'MAINTENANCE', label: 'Maintenance', color: 'bg-amber-100 text-amber-700' },
  { value: 'RESERVED', label: 'Reserved', color: 'bg-blue-100 text-blue-700' },
  { value: 'CLEANING', label: 'Cleaning', color: 'bg-purple-100 text-purple-700' },
];

export const BOOKING_STATUSES = [
  { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'CONFIRMED', label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
  { value: 'CHECKED_IN', label: 'Checked In', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'CHECKED_OUT', label: 'Checked Out', color: 'bg-gray-100 text-gray-700' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
];

export const BOOKING_TYPES = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'WALK_IN', label: 'Walk-in' },
  { value: 'ADVANCE', label: 'Advance' },
];

export const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'PAYPAL', label: 'PayPal' },
  { value: 'STRIPE', label: 'Stripe' },
];

export const PAYMENT_STATUSES = [
  { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'COMPLETED', label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'FAILED', label: 'Failed', color: 'bg-red-100 text-red-700' },
  { value: 'REFUNDED', label: 'Refunded', color: 'bg-purple-100 text-purple-700' },
];

export const HOUSEKEEPING_TYPES = [
  { value: 'CLEANING', label: 'Cleaning' },
  { value: 'INSPECTION', label: 'Inspection' },
  { value: 'LAUNDRY', label: 'Laundry' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
];

export const PRIORITY_LEVELS = [
  { value: 'LOW', label: 'Low', color: 'bg-gray-100 text-gray-700' },
  { value: 'MEDIUM', label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  { value: 'HIGH', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'URGENT', label: 'Urgent', color: 'bg-red-100 text-red-700' },
];

export const ORDER_STATUSES = [
  { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'PREPARING', label: 'Preparing', color: 'bg-blue-100 text-blue-700' },
  { value: 'SERVED', label: 'Served', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'COMPLETED', label: 'Completed', color: 'bg-gray-100 text-gray-700' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
];

export const ATTENDANCE_STATUSES = [
  { value: 'PRESENT', label: 'Present', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'ABSENT', label: 'Absent', color: 'bg-red-100 text-red-700' },
  { value: 'LATE', label: 'Late', color: 'bg-orange-100 text-orange-700' },
  { value: 'HALF_DAY', label: 'Half Day', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'ON_LEAVE', label: 'On Leave', color: 'bg-purple-100 text-purple-700' },
];

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'] },
  { path: '/rooms', label: 'Rooms', icon: 'BedDouble', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
  { path: '/room-types', label: 'Room Types', icon: 'Layers', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
  { path: '/bookings', label: 'Bookings', icon: 'CalendarCheck', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
  { path: '/guests', label: 'Guests', icon: 'Users', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
  { path: '/payments', label: 'Payments', icon: 'CreditCard', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT', 'RECEPTIONIST', 'CASHIER'] },
  { path: '/invoices', label: 'Invoices', icon: 'FileText', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'] },
  { path: '/housekeeping', label: 'Housekeeping', icon: 'SprayCan', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'] },
  { path: '/staff', label: 'Staff', icon: 'UserCog', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
  { path: '/departments', label: 'Departments', icon: 'Building2', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
  { path: '/restaurant', label: 'Restaurant', icon: 'UtensilsCrossed', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER', 'CHEF', 'WAITER'] },
  { path: '/inventory', label: 'Inventory', icon: 'Package', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'] },
  { path: '/suppliers', label: 'Suppliers', icon: 'Truck', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/attendance', label: 'Attendance', icon: 'ClipboardList', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
  { path: '/payroll', label: 'Payroll', icon: 'CircleDollarSign', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/maintenance', label: 'Maintenance', icon: 'Wrench', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'] },
  { path: '/purchases', label: 'Purchases', icon: 'ShoppingCart', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/expenses', label: 'Expenses', icon: 'DollarSign', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/revenue', label: 'Revenue', icon: 'TrendingUp', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/reports', label: 'Reports', icon: 'BarChart3', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
  { path: '/settings', label: 'Settings', icon: 'Settings', roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
  { path: '/audit-logs', label: 'Audit Logs', icon: 'ScrollText', roles: ['SUPER_ADMIN'] },
];

export const SIDEBAR_NAV = [
  {
    category: 'Front Desk',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'] },
      { path: '/bookings', label: 'Bookings', icon: CalendarCheck, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
      { path: '/guests', label: 'Guests', icon: Users, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
      { path: '/rooms', label: 'Rooms', icon: BedDouble, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'] },
      { path: '/room-types', label: 'Room Types', icon: Layers, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
    ],
  },
  {
    category: 'Operations',
    items: [
      { path: '/housekeeping', label: 'Housekeeping', icon: SprayCan, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'] },
      { path: '/maintenance', label: 'Maintenance', icon: Wrench, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'] },
      { path: '/staff', label: 'Staff', icon: UserCog, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
      { path: '/departments', label: 'Departments', icon: Building2, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
      { path: '/attendance', label: 'Attendance', icon: ClipboardList, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
      { path: '/payroll', label: 'Payroll', icon: CircleDollarSign, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
    ],
  },
  {
    category: 'Restaurant',
    items: [
      { path: '/restaurant', label: 'Restaurant', icon: UtensilsCrossed, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER', 'CHEF', 'WAITER'] },
    ],
  },
  {
    category: 'Inventory',
    items: [
      { path: '/inventory', label: 'Inventory', icon: Package, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'] },
      { path: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
      { path: '/purchases', label: 'Purchases', icon: ShoppingCart, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
    ],
  },
  {
    category: 'Finance',
    items: [
      { path: '/payments', label: 'Payments', icon: CreditCard, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT', 'RECEPTIONIST', 'CASHIER'] },
      { path: '/invoices', label: 'Invoices', icon: FileText, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'] },
      { path: '/expenses', label: 'Expenses', icon: ReceiptText, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
      { path: '/revenue', label: 'Revenue', icon: TrendingUp, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
      { path: '/reports', label: 'Reports', icon: BarChart3, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'] },
    ],
  },
  {
    category: 'Administration',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings, roles: ['SUPER_ADMIN', 'HOTEL_MANAGER'] },
      { path: '/audit-logs', label: 'Audit Logs', icon: ScrollText, roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    category: 'My Account',
    items: [
      { path: '/my-account', label: 'My Account', icon: User, roles: ['CUSTOMER'] },
    ],
  },
];

export const ROLE_HOME = {
  SUPER_ADMIN: '/dashboard',
  HOTEL_MANAGER: '/dashboard',
  RECEPTIONIST: '/dashboard',
  ACCOUNTANT: '/dashboard',
  CASHIER: '/payments',
  HOUSEKEEPING: '/housekeeping',
  RESTAURANT_MANAGER: '/restaurant',
  CHEF: '/restaurant',
  WAITER: '/restaurant',
  CUSTOMER: '/my-account',
};
