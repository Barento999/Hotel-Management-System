import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import { ArrowLeft, BedDouble, Wifi, Car, Coffee, Bath, Users, CalendarCheck } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUS_COLORS = {
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  OCCUPIED: 'bg-red-100 text-red-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
  RESERVED: 'bg-blue-100 text-blue-700',
  CLEANING: 'bg-purple-100 text-purple-700',
};

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/rooms/${id}`).then((r) => { setRoom(r.data.room || r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner className="mt-20" />;
  if (!room) return <div className="text-center py-20 text-slate-500">Room not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/rooms" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
        <ArrowLeft className="w-4 h-4" /> Back to Rooms
      </Link>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Room {room.room_number}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{room.room_type?.name || room.type || 'Standard'}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[room.status] || 'bg-gray-100 text-gray-700'}`}>
            {room.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: BedDouble, label: 'Floor', value: room.floor || 'N/A' },
            { icon: Users, label: 'Capacity', value: `${room.capacity || 2} guests` },
            { icon: BedDouble, label: 'Price', value: `$${room.price_per_night || room.rate || 0}/night` },
            { icon: CalendarCheck, label: 'Type', value: room.room_type?.name || room.type || 'Standard' },
          ].map((item) => (
            <div key={item.label} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
              <item.icon className="w-5 h-5 text-slate-400 mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-white">{item.value}</p>
            </div>
          ))}
        </div>

        {room.amenities && room.amenities.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities.map((a) => (
                <span key={a} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full">{a}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
