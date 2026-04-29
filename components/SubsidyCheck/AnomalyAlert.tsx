"use client";

interface NDVIDataPoint {
  date: string;
  ndvi: number;
}

interface AnomalyAlertProps {
  ndviData: NDVIDataPoint[];
  fertilizerDate: string | null;
  threshold?: number;
}

export default function AnomalyAlert({ ndviData, fertilizerDate, threshold = 0.05 }: AnomalyAlertProps) {
  if (!fertilizerDate) {
    return <div className="p-4 bg-gray-100 text-gray-600 rounded-xl text-sm">Нет данных о дате внесения удобрений</div>;
  }
  if (ndviData.length === 0) {
    return <div className="p-4 bg-gray-100 text-gray-600 rounded-xl text-sm">Нет данных NDVI для анализа</div>;
  }

  const sortedData = [...ndviData].sort((a, b) => a.date.localeCompare(b.date));
  const fertDate = new Date(fertilizerDate);
  let afterIndex = sortedData.findIndex((d) => new Date(d.date) >= fertDate);
  const beforeIndex = afterIndex > 0 ? afterIndex - 1 : 0;
  if (afterIndex === -1) afterIndex = sortedData.length - 1;

  const beforeNDVI = sortedData[beforeIndex]?.ndvi || 0;
  const afterNDVI = sortedData[afterIndex]?.ndvi || beforeNDVI;
  const growth = afterNDVI - beforeNDVI;
  const isSuspicious = growth < threshold;
  const growthPercent = (growth * 100).toFixed(1);

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        isSuspicious
          ? "bg-red-50/80 border-red-200 text-red-800"
          : "bg-primary-light/30 border-primary/20 text-primary-dark"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl">{isSuspicious ? "" : ""}</span>
        <div>
          <strong className="block text-base">
            {isSuspicious ? "Подозрение на нецелевое использование" : "Удобрения внесены эффективно"}
          </strong>
          <div className="text-sm mt-2 space-y-1 opacity-90">
            <p>Дата внесения: {fertilizerDate}</p>
            <p>NDVI до: {beforeNDVI.toFixed(3)}</p>
            <p>NDVI после: {afterNDVI.toFixed(3)}</p>
            <p className="font-medium">
              Прирост: {growthPercent}% {isSuspicious && `(ожидалось >${(threshold * 100).toFixed(0)}%)`}
            </p>
          </div>
          {isSuspicious && (
            <p className="text-sm mt-3 border-t border-red-200 pt-2">
              Рекомендуется провести выездную проверку или запросить документацию.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}