"use client";

import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import NDVITimeline, { NDVIDataPoint } from "@/components/Charts/NDVITimeline";
import AnomalyAlert from "@/components/SubsidyCheck/AnomalyAlert";
import YieldForecast from "@/components/Forecast/YieldForecast";

const SENTINEL_HUB_INSTANCE_ID = process.env.NEXT_PUBLIC_SH_INSTANCE_ID || "";
const SENTINEL_HUB_LAYER_ID = "NDVI";

const center: L.LatLngExpression = [54.875, 69.150]; // Петропавловск

function SentinelNDVILayer() {
  const map = useMap();
  useEffect(() => {
    if (!SENTINEL_HUB_INSTANCE_ID) return;
    const wmsLayer = L.tileLayer.wms(
      `https://services.sentinel-hub.com/ogc/wms/${SENTINEL_HUB_INSTANCE_ID}`,
      {
        layers: SENTINEL_HUB_LAYER_ID,
        format: "image/png",
        transparent: true,
        attribution: "Sentinel-2",
        maxZoom: 18,
        time: "2025-05-01/2025-08-31",
        styles: "",
      }
    ).addTo(map);
    return () => {
      map.removeLayer(wmsLayer);
    };
  }, [map]);
  return null;
}

export default function AgroMap() {
  const [fieldsData, setFieldsData] = useState<any>(null);
  const [selectedField, setSelectedField] = useState<any>(null);
  const [currentNDVIData, setCurrentNDVIData] = useState<NDVIDataPoint[]>([]);

  useEffect(() => {
    fetch("/data/sko-fields.geojson")
      .then((res) => res.json())
      .then((data) => setFieldsData(data));
  }, []);

  const onEachField = (feature: any, layer: L.Layer) => {
    const props = feature.properties;
    layer.bindPopup(`
      <strong>${props.name}</strong><br/>
      Культура: ${props.crop}<br/>
      Площадь: ${props.area_ha} га<br/>
      Статус субсидии: ${props.subsidy_status}
    `);
    layer.on({
      click: () => {
        setSelectedField(feature);
        setCurrentNDVIData([]);
      },
    });
  };

  return (
    <div className="flex gap-4">
      <div className="w-2/3">
        <MapContainer center={center} zoom={12} style={{ height: "600px", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <SentinelNDVILayer />
          {fieldsData && (
            <GeoJSON
              data={fieldsData}
              style={() => ({
                color: "#ff7800",
                weight: 3,
                fillOpacity: 0.1,
              })}
              onEachFeature={onEachField}
            />
          )}
        </MapContainer>
      </div>
      <div className="w-1/3 bg-white p-4 rounded-lg shadow overflow-auto" style={{ maxHeight: "600px" }}>
        {selectedField ? (
          <>
            <h3 className="font-bold text-lg mb-2">{selectedField.properties.name}</h3>
            <p>Культура: {selectedField.properties.crop}</p>
            <p>Площадь: {selectedField.properties.area_ha} га</p>
            <p className="mb-4">Статус субсидии: {selectedField.properties.subsidy_status}</p>

            <h4 className="font-semibold mb-2">Динамика NDVI</h4>
            <NDVITimeline
              fieldId={selectedField.properties.id}
              geometry={selectedField.geometry}
              onDataLoaded={setCurrentNDVIData}
            />

            <div className="mt-4">
              <AnomalyAlert
                ndviData={currentNDVIData}
                fertilizerDate={selectedField.properties.fertilizer_date || null}
              />
            </div>

            <div className="mt-4">
              <YieldForecast
                ndviData={currentNDVIData}
                crop={selectedField.properties.crop}
                fieldId={selectedField.properties.id}
              />
            </div>
          </>
        ) : (
          <p className="text-gray-500">Выберите поле на карте</p>
        )}
      </div>
    </div>
  );
}