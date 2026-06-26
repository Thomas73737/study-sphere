import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
}

interface PieChartWithLegendProps {
  data: ChartDataItem[];
  emptyMessage?: string;
}

export function PieChartWithLegend({ data, emptyMessage = "No data" }: PieChartWithLegendProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6">
      <ResponsiveContainer width={160} height={160}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={45}
            outerRadius={70}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-sm">{item.name}</span>
            <span className="text-sm font-semibold ml-auto">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
