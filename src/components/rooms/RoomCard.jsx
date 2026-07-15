import { Users, Layers } from 'lucide-react';
import Card from '../ui/Card';
import RoomStatusBadge from './RoomStatusBadge';

export default function RoomCard({ room, onClick }) {
  if (!room) return null;

  return (
    <Card
      hoverable
      className="flex flex-col"
      onClick={() => onClick?.(room)}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {room.roomNumber || room.room_number}
        </h3>
        <RoomStatusBadge status={room.status} size="sm" />
      </div>

      <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
        {room.roomType || room.room_type_name}
      </p>

      <div className="mt-3 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        {room.floor && (
          <div className="flex items-center gap-1">
            <Layers size={14} />
            <span>Floor {room.floor}</span>
          </div>
        )}
        {room.maxCapacity && (
          <div className="flex items-center gap-1">
            <Users size={14} />
            <span>{room.maxCapacity} max</span>
          </div>
        )}
      </div>
    </Card>
  );
}
