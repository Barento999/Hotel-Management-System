import { ROOM_STATUSES, BOOKING_STATUSES, PAYMENT_STATUSES, ORDER_STATUSES, ATTENDANCE_STATUSES, HOUSEKEEPING_TYPES, PRIORITY_LEVELS } from '../constants';

export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusColor(status, type) {
  const maps = {
    room: Object.fromEntries(ROOM_STATUSES.map((s) => [s.value, s.color])),
    booking: Object.fromEntries(BOOKING_STATUSES.map((s) => [s.value, s.color])),
    payment: Object.fromEntries(PAYMENT_STATUSES.map((s) => [s.value, s.color])),
    order: Object.fromEntries(ORDER_STATUSES.map((s) => [s.value, s.color])),
    attendance: Object.fromEntries(ATTENDANCE_STATUSES.map((s) => [s.value, s.color])),
    housekeeping: Object.fromEntries(HOUSEKEEPING_TYPES.map((s) => [s.value, s.color])),
    priority: Object.fromEntries(PRIORITY_LEVELS.map((s) => [s.value, s.color])),
  };
  return maps[type]?.[status] || 'bg-gray-100 text-gray-700';
}

export function getInitials(name) {
  if (!name) return '';
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function generateBookingNumber() {
  const prefix = 'BK';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function generateInvoiceNumber() {
  const prefix = 'INV';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.abs(end - start);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function truncate(str, length = 50) {
  if (!str || str.length <= length) return str;
  return str.substring(0, length) + '...';
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function downloadFile(data, filename, mimeType = 'application/octet-stream') {
  const blob = new Blob([data], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('en-US').format(num);
}
