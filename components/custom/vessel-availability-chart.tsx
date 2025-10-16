"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from "recharts";

export const STATUS_COLORS = {
  "On Hire": "#0c926cff",
  "Spot Charter": "#044633ff",
  Sailing: "#1e40af",
  Docking: "#155e75",
  "Breakdown (SOS)": "#991b1b",
  Standby: "#cdd0d9ff",
  "Off Hire": "#898e95ff",
};
const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({
  cx = 0,
  cy = 0,
  midAngle = 0,
  innerRadius = 0,
  outerRadius = 0,
  percent = 0,
}: Partial<{
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
}>) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? "start" : "end"} dominantBaseline="central">
      {`${((percent ?? 0) * 100).toFixed(0)}%`}
    </text>
  );
};

export default function VesselAvailabilityChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Vessel Availability</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomizedLabel}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]} />
              ))}
            </Pie>
            <Legend layout="vertical" verticalAlign="middle" align="right" iconType="square" />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
