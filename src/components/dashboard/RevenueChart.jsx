import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import Card from '../ui/Card';
import { SkeletonRectangle } from '../ui/LoadingSkeleton';
import { useTheme } from '../../context/ThemeContext';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
        {label}
      </p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs text-slate-600 dark:text-slate-400">
          <span
            className="inline-block w-2 h-2 rounded-full mr-1.5"
            style={{ backgroundColor: entry.color }}
          />
          {entry.name === 'revenue'
            ? `Revenue: $${entry.value.toLocaleString()}`
            : entry.name === 'expenses'
            ? `Expenses: $${entry.value.toLocaleString()}`
            : entry.name === 'net'
            ? `Net: $${entry.value.toLocaleString()}`
            : `${entry.name}: ${entry.value}`}
        </p>
      ))}
    </div>
  );
};

export default function RevenueChart({ data, loading }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#334155' : '#e2e8f0';
  const axisTickFill = isDark ? '#94a3b8' : '#64748b';

  return (
    <Card
      headerTitle="Monthly Revenue"
      headerSubtitle="Last 12 months"
    >
      {loading ? (
        <div className="space-y-4 py-4">
          <SkeletonRectangle height={250} className="rounded-lg" />
        </div>
      ) : (
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: axisTickFill }}
                axisLine={{ stroke: gridStroke }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: axisTickFill }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#revGrad)"
                name="revenue"
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#expGrad)"
                name="expenses"
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
