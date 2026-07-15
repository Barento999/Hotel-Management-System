import { Mail, Phone, MapPin, Pencil, User } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

export default function SupplierInfoCard({ supplier, onEdit }) {
  if (!supplier) return null;

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {supplier.name}
          </h3>

          {supplier.contactPerson && (
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <User size={14} className="shrink-0" />
              <span>{supplier.contactPerson}</span>
            </div>
          )}

          {supplier.email && (
            <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Mail size={14} className="shrink-0" />
              <span className="truncate">{supplier.email}</span>
            </div>
          )}

          {supplier.phone && (
            <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Phone size={14} className="shrink-0" />
              <span>{supplier.phone}</span>
            </div>
          )}

          {(supplier.address || supplier.city || supplier.country) && (
            <div className="mt-1.5 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
              <MapPin size={14} className="shrink-0 mt-0.5" />
              <span className="break-words">
                {[supplier.address, supplier.city, supplier.country].filter(Boolean).join(', ')}
              </span>
            </div>
          )}
        </div>

        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={Pencil}
            onClick={() => onEdit(supplier)}
          >
            Edit
          </Button>
        )}
      </div>
    </Card>
  );
}
