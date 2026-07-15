import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Card from '../ui/Card';
import { SkeletonRectangle } from '../ui/LoadingSkeleton';

const DEFAULT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {payload[0].name}
      </p>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        {payload[0].value} rooms
      </p>
    </div>
  );
};

function renderLegend(props) {
  const { payload } = props;
  return (
    <div className="flex flex-wrap gap-3 mt-2 justify-center">
      {payload.map((entry, i) => (
        <div
          key={entry.value}
          className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400"
        >
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.value}
        </div>
      ))}
    </div>
  );
}

export default function RoomTypePie({ data, loading }) {
  return (
    <Card
      headerTitle="Room Type Distribution"
      headerSubtitle="Current inventory"
    >
      {loading ? (
        <div className="space-y-4 py-4">
          <SkeletonRectangle height={250} className="rounded-lg" />
        </div>
      ) : (
        <div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend content={renderLegend} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </Card>
  );
}
