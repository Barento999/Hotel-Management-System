import { MapPin, Phone, Mail, Pencil } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

export default function BranchCard({ branch, onEdit }) {
  if (!branch) return null;

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {branch.name}
          </h3>

          {(branch.address || branch.city || branch.country) && (
            <div className="mt-2 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
              <MapPin size={14} className="shrink-0 mt-0.5" />
              <span className="break-words">
                {[branch.address, branch.city, branch.country].filter(Boolean).join(', ')}
              </span>
            </div>
          )}

          {branch.phone && (
            <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Phone size={14} className="shrink-0" />
              <span>{branch.phone}</span>
            </div>
          )}

          {branch.email && (
            <div className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Mail size={14} className="shrink-0" />
              <span className="truncate">{branch.email}</span>
            </div>
          )}
        </div>

        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={Pencil}
            onClick={() => onEdit(branch)}
          >
            Edit
          </Button>
        )}
      </div>
    </Card>
  );
}
