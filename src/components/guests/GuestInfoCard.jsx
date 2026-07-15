import { Mail, Phone, MapPin, CreditCard, Shield, Crown } from 'lucide-react';
import Card from '../ui/Card';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';

export default function GuestInfoCard({ guest }) {
  if (!guest) return null;

  const user = guest.user || {};

  return (
    <Card>
      <div className="flex items-start gap-4">
        <Avatar name={user.fullName} size="xl" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user.fullName || 'Unknown Guest'}
            </h3>
            {guest.isVip && (
              <Badge variant="warning" size="sm" dot>
                VIP
              </Badge>
            )}
            {guest.isBlacklisted && (
              <Badge variant="danger" size="sm" dot>
                Blacklisted
              </Badge>
            )}
          </div>

          {user.email && (
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Mail size={14} className="shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
          )}

          {user.phone && (
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Phone size={14} className="shrink-0" />
              <span>{user.phone}</span>
            </div>
          )}

          {(guest.address || guest.city || guest.country) && (
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <MapPin size={14} className="shrink-0" />
              <span className="truncate">
                {[guest.address, guest.city, guest.country].filter(Boolean).join(', ')}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {guest.passport && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <CreditCard size={14} className="shrink-0" />
            <span>Passport: {guest.passport}</span>
          </div>
        )}
        {guest.nationalId && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <Shield size={14} className="shrink-0" />
            <span>National ID: {guest.nationalId}</span>
          </div>
        )}
      </div>

      {typeof guest.loyaltyPoints === 'number' && (
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Crown size={14} className="text-amber-500" />
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {guest.loyaltyPoints.toLocaleString()} loyalty points
          </span>
        </div>
      )}
    </Card>
  );
}
