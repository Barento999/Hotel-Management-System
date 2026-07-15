import { useState, useEffect } from 'react';
import api from '../api/axios';
import { X, ConciergeBell } from 'lucide-react';
import { useToast } from '../components/Toast';

const categoryColors = {
  food: 'bg-orange-100 text-orange-700',
  spa: 'bg-pink-100 text-pink-700',
  laundry: 'bg-blue-100 text-blue-700',
  transport: 'bg-emerald-100 text-emerald-700',
  other: 'bg-slate-100 text-slate-600',
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderForm, setOrderForm] = useState({ booking_id: '', service_id: '', quantity: 1 });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingOrders, setBookingOrders] = useState([]);
  const { addToast } = useToast();

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data));
    api.get('/bookings', { params: { status: 'checked_in' } }).then((r) => setBookings(r.data));
  }, []);

  const openOrderModal = (service) => {
    setOrderForm({ booking_id: '', service_id: service.id, quantity: 1 });
    setShowOrderModal(true);
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    try {
      await api.post('/services/order', orderForm);
      setShowOrderModal(false);
      if (selectedBooking) loadOrders(selectedBooking);
      addToast('Service ordered successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Error ordering service', 'error');
    }
  };

  const loadOrders = async (bookingId) => {
    setSelectedBooking(bookingId);
    const res = await api.get(`/services/orders/${bookingId}`);
    setBookingOrders(res.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Hotel Services</h1>
        <p className="text-slate-500 text-sm">Manage and order hotel amenities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <ConciergeBell className="w-5 h-5 text-slate-400" />
                <h3 className="font-semibold text-slate-800">{s.name}</h3>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[s.category] || categoryColors.other}`}>
                {s.category}
              </span>
            </div>
            <p className="text-sm text-slate-500 mb-3">{s.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-slate-800">${parseFloat(s.price).toFixed(2)}</span>
              <button onClick={() => openOrderModal(s)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">
                Order
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="font-semibold text-slate-800 mb-4">View Orders by Booking</h3>
        <div className="flex gap-3 mb-4">
          <select value={selectedBooking || ''} onChange={(e) => loadOrders(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm flex-1">
            <option value="">Select a booking</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>{b.guest_name} - Room {b.room_number}</option>
            ))}
          </select>
        </div>
        {bookingOrders.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Service</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Qty</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Total</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Ordered</th>
                </tr>
              </thead>
              <tbody>
                {bookingOrders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-100">
                    <td className="px-4 py-3 font-medium">{o.service_name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColors[o.category] || categoryColors.other}`}>
                        {o.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">{o.quantity}</td>
                    <td className="px-4 py-3 font-bold">${parseFloat(o.total_price).toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(o.ordered_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {selectedBooking && bookingOrders.length === 0 && (
          <p className="text-slate-400 text-sm text-center py-6">No orders for this booking</p>
        )}
      </div>

      {showOrderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold">Order Service</h2>
              <button onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleOrder} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Booking</label>
                <select value={orderForm.booking_id} onChange={(e) => setOrderForm({ ...orderForm, booking_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required>
                  <option value="">Select booking</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>{b.guest_name} - Room {b.room_number}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
                <select value={orderForm.service_id} onChange={(e) => setOrderForm({ ...orderForm, service_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required>
                  <option value="">Select service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} - ${parseFloat(s.price).toFixed(2)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                <input type="number" min="1" value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
