"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import YearNDVIChart, { NDVIDataPoint } from "@/components/Charts/YearNDVIChart";
import AnomalyAlert from "@/components/SubsidyCheck/AnomalyAlert";
import YieldForecast from "@/components/Forecast/YieldForecast";

import {
  Sprout,
  TrendingUp,
  X,
  Calendar,
  Loader2,
  Droplets,
  Thermometer,
} from "lucide-react";

import { useDatasetStore } from "@/store/datasetStore";

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY || "";
const initialCenter: [number, number] = [69.15, 54.875];

const mapStyle = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/satellite/style.json?key=${MAPTILER_KEY}`
  : "https://demotiles.maplibre.org/style.json";

// ---- Геометрические утилиты ----
function getGeometrySafe(f: any) {
  return f?._geometry || f?.geometry || null;
}

function getGeometryCenter(f: any): [number, number] | null {
  const geom = getGeometrySafe(f);
  if (!geom) return null;

  try {
    if (geom.type === "Point") {
      return geom.coordinates as [number, number];
    }

    if (geom.type === "Polygon" && geom.coordinates?.[0]?.length) {
      const ring = geom.coordinates[0];

      const lng =
        ring.reduce((a: number, c: number[]) => a + c[0], 0) / ring.length;

      const lat =
        ring.reduce((a: number, c: number[]) => a + c[1], 0) / ring.length;

      return [lng, lat];
    }

    if (geom.type === "MultiPolygon") {
      const ring = geom.coordinates[0]?.[0];

      if (!ring) return null;

      const lng =
        ring.reduce((a: number, c: number[]) => a + c[0], 0) / ring.length;

      const lat =
        ring.reduce((a: number, c: number[]) => a + c[1], 0) / ring.length;

      return [lng, lat];
    }

    return null;
  } catch {
    return null;
  }
}

export default function MapLibreMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const [selectedField, setSelectedField] = useState<any>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [currentNDVIData, setCurrentNDVIData] = useState<NDVIDataPoint[]>([]);

  const [popupInfo, setPopupInfo] = useState<{
    coordinates: [number, number];
    properties: any;
  } | null>(null);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const fieldsData = useDatasetStore((s) => s.fieldsData);
  const setFieldsData = useDatasetStore((s) => s.setFieldsData);

  // Загрузка дефолтного GeoJSON при старте
  useEffect(() => {
    if (!fieldsData) {
      fetch("/data/sko-fields.geojson")
        .then((r) => r.json())
        .then((data) => setFieldsData(data))
        .catch(console.error);
    }
  }, [fieldsData, setFieldsData]);

  function closeSelectedField() {
    if (map.current && selectedFieldId !== null) {
      map.current.setFilter("fields-highlight", ["==", ["get", "id"], ""]);
      map.current.setPaintProperty("fields-highlight", "line-opacity", 0);
    }

    setSelectedField(null);
    setSelectedFieldId(null);
    setPopupInfo(null);
    setSelectedDate("");
    setGeoError(null);
    setCurrentNDVIData([]);

    if (abortRef.current) {
      abortRef.current.abort();
    }
  }

  const handleMapClick = useCallback(
    (e: any) => {
      const mi = map.current;
      if (!mi) return;

      const feats = mi.queryRenderedFeatures(e.point, {
        layers: ["fields-layer"],
      });

      if (feats.length > 0) {
        const feat = feats[0];
        const fieldId = feat.properties.id;

        // Снимаем выделение с предыдущего поля
        if (selectedFieldId !== null) {
          mi.setFilter("fields-highlight", ["==", ["get", "id"], ""]);
        }

        // Устанавливаем новое выделение
        mi.setFilter("fields-highlight", ["==", ["get", "id"], fieldId]);
        mi.setPaintProperty("fields-highlight", "line-opacity", 1);

        setSelectedField(feat);
        setSelectedFieldId(fieldId);
        setCurrentNDVIData([]);

        setPopupInfo({
          coordinates: [e.lngLat.lng, e.lngLat.lat],
          properties: feat.properties,
        });

        setSelectedDate("");
        setGeoError(null);

        if (abortRef.current) {
          abortRef.current.abort();
        }
      } else {
        // Клик мимо полей — снимаем выделение
        if (selectedFieldId !== null && mi) {
          mi.setFilter("fields-highlight", ["==", ["get", "id"], ""]);
          mi.setPaintProperty("fields-highlight", "line-opacity", 0);
        }

        setSelectedField(null);
        setSelectedFieldId(null);
        setPopupInfo(null);
      }
    },
    [selectedFieldId]
  );

  // Обновление слоя полей и добавление EOS LandViewer
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const mi = map.current;

    // Удаляем старые слои, если были
    if (mi.getLayer("fields-layer")) mi.removeLayer("fields-layer");
    if (mi.getLayer("fields-outline")) mi.removeLayer("fields-outline");
    if (mi.getLayer("fields-highlight")) mi.removeLayer("fields-highlight");
    if (mi.getSource("fields")) mi.removeSource("fields");

    // Источник полей из GeoJSON
    mi.addSource("fields", {
      type: "geojson",
      data: fieldsData || {
        type: "FeatureCollection",
        features: [],
      },
    });

    const layers = mi.getStyle().layers;
    const rasterLayer = layers?.find((l: any) => l.type === "raster");
    const beforeId = rasterLayer?.id;

    // Заливка полей
    mi.addLayer(
      {
        id: "fields-layer",
        type: "fill",
        source: "fields",
        paint: {
          "fill-color": "#2e7d32",
          "fill-opacity": 0.2,
        },
      },
      beforeId
    );

    // Обводка всех полей
    mi.addLayer({
      id: "fields-outline",
      type: "line",
      source: "fields",
      layout: {},
      paint: {
        "line-color": "#ff7800",
        "line-width": 3,
        "line-opacity": 0.8,
      },
    });

    // Слой для выделенного поля
    mi.addLayer({
      id: "fields-highlight",
      type: "line",
      source: "fields",
      layout: {},
      paint: {
        "line-color": "#ff0000",
        "line-width": 5,
        "line-opacity": 0,
      },
      filter: ["==", ["get", "id"], ""],
    });

    // ---- Добавляем EOS LandViewer WMS ----
    if (mi.getLayer("eos-layer")) mi.removeLayer("eos-layer");
    if (mi.getSource("eos-source")) mi.removeSource("eos-source");

    const eosUrl =
      "https://eos.com/landviewer/wms/53680b17-630f-413d-b7d1-fcf335e2088e";

    mi.addSource("eos-source", {
      type: "raster",
      tiles: [
        `${eosUrl}?service=WMS&version=1.3.0&request=GetMap&layers=default&styles=&crs=EPSG:3857&bbox={bbox-epsg-3857}&width=256&height=256&format=image/png&transparent=true`,
      ],
      tileSize: 256,
      attribution: "EOS LandViewer",
    });

    mi.addLayer({
      id: "eos-layer",
      type: "raster",
      source: "eos-source",
      paint: {
        "raster-opacity": 0.75,
      },
    });

    console.log("🎨 Слои полей и EOS обновлены");

    // Подгоняем карту под все полигоны
    if (fieldsData) {
      const bounds = fieldsData.features.reduce(
        (b: maplibregl.LngLatBounds, f: any) => {
          const g = f.geometry;

          if (!g) return b;

          if (g.type === "Polygon") {
            g.coordinates[0].forEach((c: any) => b.extend(c));
          } else if (g.type === "MultiPolygon") {
            g.coordinates.forEach((p: any) =>
              p[0].forEach((c: any) => b.extend(c))
            );
          } else if (g.type === "Point") {
            b.extend(g.coordinates);
          }

          return b;
        },
        new maplibregl.LngLatBounds()
      );

      if (!bounds.isEmpty()) {
        mi.fitBounds(bounds, {
          padding: 50,
          maxZoom: 14,
        });
      }
    }

    mi.off("click", "fields-layer", handleMapClick);
    mi.on("click", "fields-layer", handleMapClick);
  }, [mapLoaded, fieldsData, handleMapClick]);

  // Инициализация карты
  useEffect(() => {
    if (!mapContainer.current) return;

    const instance = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: initialCenter,
      zoom: 10,
    });

    instance.on("load", () => {
      setMapLoaded(true);
      map.current = instance;
    });

    return () => instance.remove();
  }, []);

  // Загрузка погоды и годового NDVI при смене даты
  useEffect(() => {
    if (!selectedField || !selectedDate) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    (async () => {
      setLoadingWeather(true);
      setGeoError(null);

      // Сброс старых данных
      setSelectedField((prev: any) => ({
        ...prev,
        properties: {
          ...prev?.properties,
          weather: undefined,
          ndviTimeline: undefined,
          year: undefined,
          selectedDate: undefined,
          dynamicFertilizerDate: undefined,
        },
      }));

      setCurrentNDVIData([]);

      try {
        const center = getGeometryCenter(selectedField);

        if (!center) {
          setGeoError("Не удалось определить координаты поля");
          setLoadingWeather(false);
          return;
        }

        const [lng, lat] = center;
        const dateParam = selectedDate.replace(/-/g, "");
        const year = new Date(selectedDate).getFullYear();

        // Погода NASA
        const weatherRes = await fetch(
          `/api/nasa-weather?lat=${lat.toFixed(4)}&lng=${lng.toFixed(
            4
          )}&date=${dateParam}`,
          {
            signal: controller.signal,
          }
        );

        if (!weatherRes.ok) {
          throw new Error("Ошибка получения погоды");
        }

        const weather = await weatherRes.json();

        // NDVI за весь год
        const ndviRes = await fetch("/api/satellite/ndvi-timeseries", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fieldId: selectedField.properties.id || 1,
            polygon: getGeometrySafe(selectedField),
            from: `${year}-01-01`,
            to: `${year}-12-31`,
          }),
          signal: controller.signal,
        });

        if (!ndviRes.ok) {
          throw new Error("Ошибка получения NDVI");
        }

        const ndviData = await ndviRes.json();
        const timeline = ndviData.timeline || [];

        // Подстраиваем дату удобрений под выбранный год
        const originalFertDate = selectedField.properties.fertilizer_date;
        let dynamicFertDate: string | null = null;

        if (originalFertDate) {
          const [, monthDay] = originalFertDate.split(/^\d{4}-/);
          dynamicFertDate = `${year}-${monthDay}`;
        }

        setSelectedField((prev: any) => ({
          ...prev,
          properties: {
            ...prev?.properties,
            weather,
            selectedDate,
            ndviTimeline: timeline,
            year,
            dynamicFertilizerDate: dynamicFertDate,
          },
        }));

        setCurrentNDVIData(timeline);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error(err);
          setGeoError(err.message || "Ошибка загрузки данных");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingWeather(false);
        }
      }
    })();

    return () => controller.abort();
  }, [selectedDate, selectedField?.id]);

  const panelContent = selectedField ? (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <Sprout size={20} className="text-primary" />
          {selectedField.properties.name || "Участок"}
        </h3>

        <button
          type="button"
          onClick={closeSelectedField}
          className="rounded-full p-1 transition hover:bg-black/5"
        >
          <X size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
        <span>Культура:</span>
        <span>{selectedField.properties.crop || "—"}</span>

        <span>Площадь:</span>
        <span>
          {selectedField.properties.area_ha
            ? `${selectedField.properties.area_ha} га`
            : "—"}
        </span>

        <span>Субсидия:</span>
        <span
          className={
            selectedField.properties.subsidy_status === "Активна"
              ? "text-primary font-medium"
              : "text-yellow-600"
          }
        >
          {selectedField.properties.subsidy_status || "—"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Calendar size={18} className="text-primary" />

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2 text-sm"
          max={new Date().toISOString().split("T")[0]}
        />

        {loadingWeather && <Loader2 size={18} className="animate-spin" />}
      </div>

      {geoError && (
        <div className="p-3 bg-red-50 rounded-lg text-red-800 text-sm">
          {geoError}
        </div>
      )}

      {/* Погода */}
      {selectedField.properties.weather && !loadingWeather && (
        <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-1">
            <Thermometer size={16} />
            Погода на {selectedField.properties.selectedDate}
          </h4>

          <p className="flex items-center gap-1">
            <Thermometer size={14} />
            Температура:
            <strong>{selectedField.properties.weather.temp}°C</strong>
          </p>

          <p className="flex items-center gap-1">
            <Droplets size={14} />
            Осадки:
            <strong>{selectedField.properties.weather.precip} мм</strong>
          </p>
        </div>
      )}

      {/* Урожайность */}
      <YieldForecast
        ndviData={currentNDVIData}
        crop={selectedField.properties.crop || "Не указано"}
        fieldId={selectedField.properties.id || 1}
        weather={selectedField.properties.weather}
      />

      {/* График NDVI за год */}
      {selectedField.properties.ndviTimeline?.length > 0 ? (
        <div>
          <h4 className="font-semibold mb-2 flex items-center gap-1">
            <TrendingUp size={16} />
            Динамика NDVI {selectedField.properties.year}
          </h4>

          <div className="bg-primary-light/20 rounded-lg p-2">
            <YearNDVIChart
              key={`${selectedField.properties.id}-${selectedDate}`}
              data={selectedField.properties.ndviTimeline}
              year={selectedField.properties.year}
            />
          </div>
        </div>
      ) : (
        selectedDate &&
        !loadingWeather && (
          <div className="text-sm text-gray-500">Загрузка NDVI...</div>
        )
      )}

      {/* Аномалии удобрений */}
      <AnomalyAlert
        ndviData={currentNDVIData}
        fertilizerDate={
          selectedField.properties.dynamicFertilizerDate ||
          selectedField.properties.fertilizer_date
        }
      />
    </div>
  ) : (
    <div className="min-h-[420px] flex flex-col items-center justify-center text-foreground/50 py-12">
      <Sprout size={48} className="mb-4 opacity-50" />
      <p className="text-center">Выберите поле на карте</p>
    </div>
  );

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainer} className="h-full w-full" />

      {/* Десктопная панель справа */}
      <div className="hidden md:flex absolute top-8 right-4 w-96 max-h-[calc(100%-80px)] bg-white/95 backdrop-blur-[2px] rounded-xl border border-primary-light/30 shadow-lg overflow-hidden flex-col z-10">
        <div className="p-5 overflow-y-auto flex-1">{panelContent}</div>
      </div>

      {/* Мобильная модалка. Появляется только после выбора поля */}
      {selectedField && (
        <div className="md:hidden fixed inset-0 z-[80] bg-black/40 px-4 py-5 flex items-start justify-center">
          <div className="mt-20 w-full max-h-[calc(100vh-120px)] overflow-hidden rounded-2xl border border-primary-light/30 bg-white/95 backdrop-blur-[2px] shadow-2xl">
            <div className="max-h-[calc(100vh-120px)] overflow-y-auto p-5">
              {panelContent}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}