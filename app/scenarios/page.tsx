"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDatasetStore } from "@/store/datasetStore";
import { Calendar, MapPin, Loader2 } from "lucide-react";

const SCENARIOS = [
  { id: 1, name: "Куйбышевский округ", file: "/data/scenarios/kuibyshev.geojson" },
  { id: 2, name: "Архангельский округ (основной)", file: "/data/scenarios/arkhangelsky.geojson" },
  { id: 3, name: "Архангельский участок 1", file: "/data/scenarios/arkhangelsky-1.geojson" },
  { id: 4, name: "Архангельский участок 2", file: "/data/scenarios/arkhangelsky-2.geojson" },
];

export default function ScenariosPage() {
  const router = useRouter();
  const setFieldsData = useDatasetStore((state) => state.setFieldsData);
  const [selectedScenario, setSelectedScenario] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    if (!selectedScenario || !selectedDate) return;
    setLoading(true);
    setError(null);

    try {
      const scenario = SCENARIOS.find(s => s.id === selectedScenario)!;
      const res = await fetch(scenario.file);
      const geojson = await res.json();
      const feature = geojson.features[0];
      const coords = feature.geometry.coordinates[0];
      const lng = coords.reduce((a: number, b: number[]) => a + b[0], 0) / coords.length;
      const lat = coords.reduce((a: number, b: number[]) => a + b[1], 0) / coords.length;

      // 1. Погода NASA
      const dateParam = selectedDate.replace(/-/g, '');
      const weatherRes = await fetch(`/api/nasa-weather?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}&date=${dateParam}`);
      const weather = await weatherRes.json();

      // 2. NDVI временной ряд (Sentinel-2) за май-август выбранного года
      const year = new Date(selectedDate).getFullYear();
      const ndviRes = await fetch('/api/satellite/ndvi-timeseries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          polygon: feature.geometry,
          from: `${year}-05-01`,
          to: `${year}-08-31`,
        }),
      });
      const ndviData = await ndviRes.json();
      const ndviTimeline = ndviData.timeline || [];

      // Прикрепляем всё к свойствам фичи
      feature.properties.weather = weather;
      feature.properties.selectedDate = selectedDate;
      feature.properties.ndviTimeline = ndviTimeline;
      feature.properties.year = year;

      setFieldsData(geojson);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Ошибка загрузки данных");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-primary mb-6">Выбор участка и даты</h1>
      <p className="text-foreground/70 mb-8">
        Выберите интересующий участок и дату — мы загрузим реальную погоду NASA и спутниковые снимки Sentinel‑2.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {SCENARIOS.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedScenario(s.id)}
            className={`p-4 rounded-xl border-2 text-left transition ${
              selectedScenario === s.id
                ? "border-primary bg-primary/10"
                : "border-gray-200 hover:border-primary/50"
            }`}
          >
            <MapPin size={18} className="text-primary mb-1" />
            <span className="block font-medium">{s.name}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Calendar size={20} className="text-primary" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-primary-light/50 bg-white px-4 py-2"
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        <button
          onClick={handleStart}
          disabled={!selectedScenario || !selectedDate || loading}
          className="px-8 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark disabled:opacity-50 transition flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : null}
          {loading ? "Загрузка..." : "Показать аналитику"}
        </button>

        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>
    </div>
  );
}