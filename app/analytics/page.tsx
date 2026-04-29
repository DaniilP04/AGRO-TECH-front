"use client";

import { useEffect, useState } from "react";
import {
  Sprout,
  TrendingUp,
  AlertTriangle,
  Droplets,
  BarChart3,
  Calendar,
  Thermometer,
} from "lucide-react";
import YearNDVIChart from "@/components/Charts/YearNDVIChart";

interface FieldSummary {
  id: number;
  name: string;
  crop: string;
  area_ha: number;
  subsidy_status: string;
  avgNdvi: string;
  yield: number;
}

interface AnalyticsData {
  totalFields: number;
  totalArea: number;
  avgNdvi: string;
  avgYield: string;
  anomaliesCount: number;
  fields: FieldSummary[];
  yieldTrend: { month: string; yield: number }[];
  weather: { temp: number; precip: number };
  year: number;
}

export default function AnalyticsPage() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async (year: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/summary?year=${year}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error("Ошибка загрузки аналитики:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedYear);
  }, [selectedYear]);

  return (
    <div className="max-w-7xl mx-auto px-4 pt-6 pb-12 space-y-6">
      {/* Заголовок и выбор года */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <BarChart3 size={28} />
          Аналитика
        </h1>
        <div className="flex items-center gap-2 bg-white rounded-xl border border-primary-light/50 px-3 py-2 shadow-sm">
          <Calendar size={16} className="text-primary" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
          >
            {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !data ? (
        <div className="text-center py-12 text-gray-500">Загрузка данных...</div>
      ) : (
        <>
          {/* Карточки KPI */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="card bg-white p-5 flex flex-col">
              <span className="text-foreground/60 text-sm">Всего полей</span>
              <span className="text-3xl font-bold text-primary mt-1">
                {data.totalFields}
              </span>
              <span className="text-xs text-foreground/50 mt-2">
                активных:{" "}
                {data.fields.filter((f) => f.subsidy_status === "Активна").length}
              </span>
            </div>
            <div className="card bg-white p-5 flex flex-col">
              <span className="text-foreground/60 text-sm">Общая площадь</span>
              <span className="text-3xl font-bold text-primary mt-1">
                {data.totalArea} га
              </span>
            </div>
            <div className="card bg-white p-5 flex flex-col">
              <span className="text-foreground/60 text-sm flex items-center gap-1">
                <TrendingUp size={14} /> Средний NDVI
              </span>
              <span className="text-3xl font-bold text-primary mt-1">
                {data.avgNdvi}
              </span>
            </div>
            <div className="card bg-white p-5 flex flex-col">
              <span className="text-foreground/60 text-sm flex items-center gap-1">
                <Sprout size={14} /> Прогноз урожая
              </span>
              <span className="text-3xl font-bold text-primary mt-1">
                {data.avgYield} ц/га
              </span>
            </div>
            {/* <div className="card bg-white p-5 flex flex-col">
              <span className="text-foreground/60 text-sm flex items-center gap-1">
                <AlertTriangle size={14} /> Аномалии
              </span>
              <span className="text-3xl font-bold text-red-600 mt-1">
                {data.anomaliesCount}
              </span>
              <span className="text-xs text-foreground/50 mt-2">
                требуют проверки
              </span>
            </div> */}
          </div>

          {/* Погода и тренд */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card bg-blue-50 p-5 border border-blue-200">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800">
                Погода в регионе (на 1 июля {data.year})
              </h2>
              <div className="space-y-2 text-blue-900">
                <p className="flex items-center gap-2">
                 Температура:{" "}
                  <strong>{data.weather.temp}°C</strong>
                </p>
                <p className="flex items-center gap-2">
                  Осадки:{" "}
                  <strong>{data.weather.precip} мм</strong>
                </p>
              </div>
              <p className="text-xs text-blue-600 mt-3">
                Данные NASA POWER (усреднены для региона)
              </p>
            </div>
            <div className="card p-5">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-primary" />
                Тренд средней урожайности
              </h2>
              {data.yieldTrend.length > 0 ? (
                <div className="h-64 w-full">
                  <YearNDVIChart
                    data={data.yieldTrend.map((item) => ({
                      date: item.month + "-01",
                      ndvi: item.yield / 40,
                    }))}
                    year={data.year}
                  />
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Нет данных за год
                </div>
              )}
              <p className="text-xs text-gray-500 mt-2">
                График нормирован (0..1)
              </p>
            </div>
          </div>

          {/* Таблица полей */}
          <div className="card p-5">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Sprout size={20} className="text-primary" />
              Сводка по полям ({data.year})
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="text-left text-xs font-medium text-foreground/60 uppercase tracking-wider">
                    <th className="px-3 py-3">Хозяйство</th>
                    <th className="px-3 py-3">Культура</th>
                    <th className="px-3 py-3">Площадь (га)</th>
                    <th className="px-3 py-3">NDVI</th>
                    <th className="px-3 py-3">Урожай (ц/га)</th>
                    <th className="px-3 py-3">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.fields.map((field) => (
                    <tr key={field.id} className="text-sm hover:bg-gray-50">
                      <td className="px-3 py-3 font-medium">{field.name}</td>
                      <td className="px-3 py-3">{field.crop}</td>
                      <td className="px-3 py-3">{field.area_ha}</td>
                      <td className="px-3 py-3">{field.avgNdvi}</td>
                      <td className="px-3 py-3">{field.yield}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            field.subsidy_status === "Активна"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {field.subsidy_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}