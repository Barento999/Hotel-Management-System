export const ROOM_STATUS_COLORS = {
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  OCCUPIED: 'bg-red-100 text-red-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
  RESERVED: 'bg-blue-100 text-blue-700',
  CLEANING: 'bg-purple-100 text-purple-700',
};

export const BOOKING_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  CHECKED_IN: 'bg-emerald-100 text-emerald-700',
  CHECKED_OUT: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export const PAYMENT_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  FAILED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-purple-100 text-purple-700',
};

export const INVOICE_STATUS_COLORS = {
  DRAFT: 'bg-gray-100 text-gray-700',
  SENT: 'bg-blue-100 text-blue-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  OVERDUE: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-700',
};

export const HOUSEKEEPING_STATUS_COLORS = {
  CLEANING: 'bg-blue-100 text-blue-700',
  INSPECTION: 'bg-amber-100 text-amber-700',
  LAUNDRY: 'bg-purple-100 text-purple-700',
  MAINTENANCE: 'bg-red-100 text-red-700',
};

export const ORDER_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PREPARING: 'bg-blue-100 text-blue-700',
  SERVED: 'bg-emerald-100 text-emerald-700',
  COMPLETED: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export const ATTENDANCE_STATUS_COLORS = {
  PRESENT: 'bg-emerald-100 text-emerald-700',
  ABSENT: 'bg-red-100 text-red-700',
  LATE: 'bg-orange-100 text-orange-700',
  HALF_DAY: 'bg-yellow-100 text-yellow-700',
  ON_LEAVE: 'bg-purple-100 text-purple-700',
};

const maps = {
  room: ROOM_STATUS_COLORS,
  booking: BOOKING_STATUS_COLORS,
  payment: PAYMENT_STATUS_COLORS,
  invoice: INVOICE_STATUS_COLORS,
  housekeeping: HOUSEKEEPING_STATUS_COLORS,
  order: ORDER_STATUS_COLORS,
  attendance: ATTENDANCE_STATUS_COLORS,
};

export function getStatusColor(status, type) {
  return maps[type]?.[status] || 'bg-gray-100 text-gray-700';
}
