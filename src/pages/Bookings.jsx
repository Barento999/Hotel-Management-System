import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, X, LogIn, LogOut, Ban, Eye } from 'lucide-react';
import { useToast } from '../components/Toast';

const statusColors = {
  confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-emerald-100 text-emerald-700',
  checked_out: 'bg-slate-100 text-slate-600',
  cancelled: 'bg-red-100 text-red-600',
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({ guest_id: '', room_id: '', check_in: '', check_out: '', notes: '' });
  const { addToast } = useToast();

  const fetchBookings = () => {
    const params = filter ? { status: filter } : {};
    api.get('/bookings', { params }).then((r) => setBookings(r.data));
  };

  useEffect(() => {
    fetchBookings();
    api.get('/guests').then((r) => setGuests(r.data));
    api.get('/rooms', { params: { status: 'available' } }).then((r) => setRooms(r.data));
  }, [filter]);

  const openAdd = () => {
    setForm({ guest_id: '', room_id: '', check_in: '', check_out: '', notes: '' });
    setShowModal(true);
    api.get('/rooms', { params: { status: 'available' } }).then((r) => setRooms(r.data));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bookings', form);
      setShowModal(false);
      fetchBookings();
    } catch (err) {
      addToast(err.response?.data?.error || 'Error creating booking', 'error');
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await api.patch(`/bookings/${id}/check-in`);
      fetchBookings();
      setShowDetail(null);
      addToast('Check-in successful', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Check-in failed', 'error');
    }
  };

  const handleCheckOut = async (id) => {
    try {
      await api.patch(`/bookings/${id}/check-out`);
      fetchBookings();
      setShowDetail(null);
      addToast('Check-out successful', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Check-out failed', 'error');
    }
  };

  const handleCancel = async (id) => {
    if (confirm('Cancel this booking?')) {
      await api.patch(`/bookings/${id}/cancel`);
      addToast('Booking cancelled', 'success');
      fetchBookings();
      setShowDetail(null);
    }
  };

  const daysBetween = (a, b) => Math.ceil((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Bookings</h1>
          <p className="text-slate-500 text-sm">Manage reservations and check-ins</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> New Booking
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-wrap gap-2">
          {['', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
              ${filter === s ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {s ? s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Guest</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Room</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Check-in</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Check-out</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{b.guest_name}</td>
                  <td className="px-4 py-3">{b.room_number} ({b.room_type})</td>
                  <td className="px-4 py-3">{b.check_in?.slice(0, 10)}</td>
                  <td className="px-4 py-3">{b.check_out?.slice(0, 10)}</td>
                  <td className="px-4 py-3 font-medium">${parseFloat(b.total_amount).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[b.status]}`}>
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setShowDetail(b)} className="p-1.5 hover:bg-slate-100 rounded-lg" title="View">
                        <Eye className="w-4 h-4 text-slate-500" />
                      </button>
                      {b.status === 'confirmed' && (
                        <button onClick={() => handleCheckIn(b.id)} className="p-1.5 hover:bg-emerald-50 rounded-lg" title="Check In">
                          <LogIn className="w-4 h-4 text-emerald-600" />
                        </button>
                      )}
                      {b.status === 'checked_in' && (
                        <button onClick={() => handleCheckOut(b.id)} className="p-1.5 hover:bg-amber-50 rounded-lg" title="Check Out">
                          <LogOut className="w-4 h-4 text-amber-600" />
                        </button>
                      )}
                      {['confirmed'].includes(b.status) && (
                        <button onClick={() => handleCancel(b.id)} className="p-1.5 hover:bg-red-50 rounded-lg" title="Cancel">
                          <Ban className="w-4 h-4 text-red-500" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><td colSpan="7" className="px-4 py-12 text-center text-slate-400">No bookings found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold">New Booking</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Guest</label>
                <select value={form.guest_id} onChange={(e) => setForm({ ...form, guest_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required>
                  <option value="">Select guest</option>
                  {guests.map((g) => <option key={g.id} value={g.id}>{g.full_name} - {g.phone}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Room</label>
                <select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required>
                  <option value="">Select room</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.room_number} - {r.room_type} (${parseFloat(r.price_per_night).toFixed(2)}/night)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-in Date</label>
                  <input type="date" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Check-out Date</label>
                  <input type="date" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" required />
                </div>
              </div>
              {form.check_in && form.check_out && form.room_id && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm">
                  <span className="text-slate-600">Estimated total: </span>
                  <span className="font-bold text-slate-800">
                    ${(
                      daysBetween(form.check_in, form.check_out) *
                      parseFloat(rooms.find((r) => r.id === form.room_id)?.price_per_night || 0)
                    ).toFixed(2)}
                  </span>
                  <span className="text-slate-500">
                    ({daysBetween(form.check_in, form.check_out)} nights)
                  </span>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" rows="2" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
                  Create Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold">Booking Details</h2>
              <button onClick={() => setShowDetail(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">Guest:</span></div>
                <div className="font-medium">{showDetail.guest_name}</div>
                <div><span className="text-slate-500">Room:</span></div>
                <div className="font-medium">{showDetail.room_number} ({showDetail.room_type})</div>
                <div><span className="text-slate-500">Floor:</span></div>
                <div className="font-medium">{showDetail.floor}</div>
                <div><span className="text-slate-500">Check-in:</span></div>
                <div className="font-medium">{showDetail.check_in?.slice(0, 10)}</div>
                <div><span className="text-slate-500">Check-out:</span></div>
                <div className="font-medium">{showDetail.check_out?.slice(0, 10)}</div>
                <div><span className="text-slate-500">Total:</span></div>
                <div className="font-bold text-lg">${parseFloat(showDetail.total_amount).toFixed(2)}</div>
                <div><span className="text-slate-500">Status:</span></div>
                <div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[showDetail.status]}`}>
                    {showDetail.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              {showDetail.notes && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm">
                  <span className="text-slate-500">Notes:</span> {showDetail.notes}
                </div>
              )}
              <div className="flex gap-2 pt-4 border-t border-slate-200">
                {showDetail.status === 'confirmed' && (
                  <button onClick={() => handleCheckIn(showDetail.id)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                    <LogIn className="w-4 h-4" /> Check In
                  </button>
                )}
                {showDetail.status === 'checked_in' && (
                  <button onClick={() => handleCheckOut(showDetail.id)}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                    <LogOut className="w-4 h-4" /> Check Out
                  </button>
                )}
                {showDetail.status === 'confirmed' && (
                  <button onClick={() => handleCancel(showDetail.id)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                    <Ban className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
