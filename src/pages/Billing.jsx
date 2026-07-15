import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, X, DollarSign, CreditCard, Banknote, Building2 } from 'lucide-react';

const methodIcons = { cash: Banknote, card: CreditCard, bank_transfer: Building2, online: DollarSign };

export default function Billing() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ booking_id: '', amount: '', payment_method: 'card', reference: '' });

  const fetchData = () => {
    api.get('/payments').then((r) => setPayments(r.data));
    api.get('/payments/stats').then((r) => setStats(r.data));
    api.get('/bookings', { params: { status: 'checked_in' } }).then((r) => setBookings(r.data));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setForm({ booking_id: '', amount: '', payment_method: 'card', reference: '' });
    setShowModal(true);
    api.get('/bookings').then((r) => setBookings(r.data));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/payments', { ...form, amount: parseFloat(form.amount) });
    setShowModal(false);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Billing & Payments</h1>
          <p className="text-slate-500 text-sm">Track payments and revenue</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Total Revenue</div>
          <div className="text-2xl font-bold text-slate-800">${(stats?.total ?? 0).toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Today&apos;s Revenue</div>
          <div className="text-2xl font-bold text-emerald-600">${(stats?.today ?? 0).toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Total Payments</div>
          <div className="text-2xl font-bold text-slate-800">{payments.length}</div>
        </div>
      </div>

      {stats?.byMethod?.length > 0 && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Revenue by Payment Method</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.byMethod.map((m) => {
              const Icon = methodIcons[m.payment_method] || DollarSign;
              return (
                <div key={m.payment_method} className="bg-slate-50 rounded-lg p-4 text-center">
                  <Icon className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                  <div className="text-lg font-bold text-slate-800">${parseFloat(m.total).toLocaleString()}</div>
                  <div className="text-xs text-slate-500 capitalize">{m.payment_method.replace('_', ' ')}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Guest</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Room</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Method</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{p.guest_name}</td>
                  <td className="px-4 py-3">{p.room_number}</td>
                  <td className="px-4 py-3 font-bold">${parseFloat(p.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 capitalize">{p.payment_method.replace('_', ' ')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${p.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                        p.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{new Date(p.paid_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan="6" className="px-4 py-12 text-center text-slate-400">No payments recorded</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold">Record Payment</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Booking</label>
                <select value={form.booking_id} onChange={(e) => setForm({ ...form, booking_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required>
                  <option value="">Select booking</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.guest_name} - Room {b.room_number} (${parseFloat(b.total_amount).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                <input type="number" step="0.01" min="0" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
                <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option value="card">Card</option>
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reference</label>
                <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })}
                  placeholder="Transaction ID or receipt number"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
