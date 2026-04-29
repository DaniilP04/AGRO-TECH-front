"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";

export interface NDVIDataPoint {
  date: string;
  ndvi: number;
}

interface YearChartProps {
  data: NDVIDataPoint[];
  year: number;
}

const SEASONS = [
  { name: "", start: "-01-01", end: "-02-28", color: "#e0f2fe" },
  { name: "", start: "-03-01", end: "-05-31", color: "#dcfce7" },
  { name: "", start: "-06-01", end: "-08-31", color: "#bbf7d0" },
  { name: "", start: "-09-01", end: "-11-30", color: "#fef9c3" },
  { name: "", start: "-12-01", end: "-12-31", color: "#e0f2fe" },
];

export default function YearNDVIChart({ data, year }: YearChartProps) {
  const referenceAreas = useMemo(() => {
    return SEASONS.map((season, idx) => {
      const x1 = `${year}${season.start}`;
      const x2 = `${year}${season.end}`;
      return (
        <ReferenceArea
          key={idx}
          x1={x1}
          x2={x2}
          fill={season.color}
          fillOpacity={0.4}
          label={season.name}
        />
      );
    });
  }, [year]);

  if (!data || data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">Нет данных за год</div>;
  }

  return (
    <div className="w-full h-72 min-w-0 min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11 }}
            tickFormatter={(val) => {
              const parts = val.split("-");
              return `${parts[1]}.${parts[2]}`;
            }}
          />
          <YAxis domain={[0, 1]} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value: any) => value.toFixed(3)}
            labelFormatter={(label) => `Дата: ${label}`}
          />
          <Legend />
          {referenceAreas}
          <Line
            type="monotone"
            dataKey="ndvi"
            stroke="#2e7d32"
            strokeWidth={3}
            dot={{ r: 4, fill: "#2e7d32" }}
            name="NDVI"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}