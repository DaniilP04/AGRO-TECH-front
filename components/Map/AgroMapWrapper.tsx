"use client";

import dynamic from "next/dynamic";

const MapLibreMap = dynamic(() => import("@/components/Map/MapLibreMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-foreground/60">
      Загрузка карты...
    </div>
  ),
});

export default function AgroMapWrapper() {
  return <MapLibreMap />;
}