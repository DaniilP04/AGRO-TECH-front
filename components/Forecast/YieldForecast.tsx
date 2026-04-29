"use client";

import { useEffect, useState } from "react";
import { NDVIDataPoint } from "@/components/Charts/YearNDVIChart";
import { Sprout, Droplets, TrendingUp, Percent, Thermometer } from "lucide-react";

interface YieldForecastProps {
  ndviData: NDVIDataPoint[];
  crop: string;
  fieldId: number;
  weather?: {
    temp?: number;
    precip?: number;
  };
}

export default function YieldForecast({ ndviData, crop, fieldId, weather }: YieldForecastProps) {
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ndviData || ndviData.length === 0) return;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/forecast/yield', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ndviSeries: ndviData,
            crop,
            fieldId,
            weather,
          }),
        });
        if (!res.ok) throw new Error('Ошибка расчёта прогноза');
        const data = await res.json();
        setForecast(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [ndviData, crop, fieldId, weather]);

  if (loading) return <div className="p-4 bg-blue-50 rounded-xl text-sm">Считаем прогноз...</div>;
  if (error) return <div className="p-4 bg-red-50 rounded-xl text-sm text-red-700">{error}</div>;
  if (!forecast) return null;

  return (
    <div className="p-4 bg-gradient-to-br from-primary-light/30 to-accent/10 rounded-xl border border-primary/20">
      <h4 className="font-semibold text-primary-dark mb-2 flex items-center gap-2">
        <Sprout size={18} />
        Прогноз урожайности
      </h4>
      <p className="text-3xl font-bold text-primary">{forecast.yield} ц/га</p>
      <div className="text-sm text-foreground/70 mt-2 space-y-1">
        <p><TrendingUp size={14} className="inline mr-1" />Средний NDVI: {forecast.avgNdvi}</p>
        {forecast.temperature != null && (
          <p><Thermometer size={14} className="inline mr-1" />Температура: {forecast.temperature}°C</p>
        )}
        {forecast.rainfall != null && (
          <p><Droplets size={14} className="inline mr-1" />Осадки: {forecast.rainfall} мм</p>
        )}
        <p><Sprout size={14} className="inline mr-1" />Культура: {forecast.crop}</p>
        <p><Percent size={14} className="inline mr-1" />Достоверность: {(forecast.confidence * 100).toFixed(0)}%</p>
      </div>
    </div>
  );
}