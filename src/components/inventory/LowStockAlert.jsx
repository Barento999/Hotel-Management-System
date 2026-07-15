import { AlertTriangle } from 'lucide-react';
import Card from '../ui/Card';

export default function LowStockAlert({ items }) {
  if (!items || items.length === 0) return null;

  const lowStockItems = items.filter(
    (item) => typeof item.quantity === 'number' && typeof item.minimumStock === 'number' && item.quantity <= item.minimumStock
  );

  if (lowStockItems.length === 0) return null;

  return (
    <Card className="border-l-4 border-l-red-500">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={18} className="text-red-500" />
        <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
          Low Stock Alert ({lowStockItems.length})
        </h3>
      </div>

      <ul className="space-y-2">
        {lowStockItems.map((item, index) => (
          <li
            key={item.id ?? index}
            className="flex items-center justify-between text-sm"
          >
            <span className="text-slate-700 dark:text-slate-300 truncate mr-2">
              {item.name}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-red-600 dark:text-red-400 font-medium">
                {item.quantity}
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-500 dark:text-slate-400">
                {item.minimumStock}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
