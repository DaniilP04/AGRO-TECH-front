"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDatasetStore } from "@/store/datasetStore";
import { Upload, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";

const EXPECTED_FIELDS = [
  { key: "name", label: "Название участка", required: true },
  { key: "crop", label: "Культура", required: false, defaultValue: "Не указано" },
  { key: "area_ha", label: "Площадь (га)", required: false, defaultValue: null },
  { key: "subsidy_status", label: "Статус субсидии", required: false, defaultValue: "Активна" },
  { key: "fertilizer_date", label: "Дата внесения удобрений", required: false, defaultValue: null },
];

export default function ImportPage() {
  const router = useRouter();
  const setFieldsData = useDatasetStore((state) => state.setFieldsData);

  const [step, setStep] = useState<"upload" | "mapping">("upload");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawGeoJSON, setRawGeoJSON] = useState<any>(null);
  const [availableFields, setAvailableFields] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [fileType, setFileType] = useState<"geojson" | "csv">("geojson");
  const [latField, setLatField] = useState<string>("");
  const [lngField, setLngField] = useState<string>("");

  // Определение разделителя CSV (запятая или точка с запятой)
  const detectDelimiter = (text: string): string => {
    const firstLine = text.split('\n')[0];
    const commas = (firstLine.match(/,/g) || []).length;
    const semicolons = (firstLine.match(/;/g) || []).length;
    return semicolons > commas ? ';' : ',';
  };

  // Парсинг CSV с учётом разделителя
  const parseCSV = (text: string): { headers: string[]; rows: string[][] } => {
    const delimiter = detectDelimiter(text);
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error("CSV должен содержать заголовок и хотя бы одну строку данных");

    const headers = lines[0].split(delimiter).map(h => h.trim().replace(/^"|"$/g, ''));
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(delimiter).map(v => v.trim().replace(/^"|"$/g, ''));
      if (values.length === headers.length) {
        rows.push(values);
      }
    }
    return { headers, rows };
  };

  const processFile = (text: string, name: string, type: "geojson" | "csv") => {
    try {
      let geojson;
      let fields: string[] = [];

      if (type === "csv") {
        const { headers, rows } = parseCSV(text);
        if (rows.length === 0) throw new Error("Не найдено ни одной валидной строки данных");

        // Создаём временный GeoJSON для этапа сопоставления (координаты будут подставлены позже)
        const features = rows.map((row, idx) => {
          const props: any = {};
          headers.forEach((h, i) => { props[h] = row[i]; });
          return {
            type: "Feature",
            properties: props,
            geometry: { type: "Point", coordinates: [0, 0] }, // временные координаты
          };
        });

        geojson = { type: "FeatureCollection", features };
        fields = headers;
        setAvailableFields(fields);

        // Автоматически ищем колонки с координатами
        const latCandidate = headers.find(h => /lat|latitude|широта/i.test(h));
        const lngCandidate = headers.find(h => /lng|lon|longitude|долгота/i.test(h));
        if (latCandidate) setLatField(latCandidate);
        if (lngCandidate) setLngField(lngCandidate);
      } else {
        geojson = JSON.parse(text);
        if (!geojson.type || geojson.type !== "FeatureCollection") {
          throw new Error("Файл должен быть типа FeatureCollection");
        }
        if (!geojson.features || !Array.isArray(geojson.features)) {
          throw new Error("Отсутствуют features в GeoJSON");
        }
        const firstFeature = geojson.features[0];
        fields = firstFeature?.properties ? Object.keys(firstFeature.properties) : [];
        setAvailableFields(fields);
      }

      setRawGeoJSON(geojson);
      setFileName(name);
      setFileType(type);

      // Автоматический маппинг обычных полей
      const autoMapping: Record<string, string> = {};
      for (const expected of EXPECTED_FIELDS) {
        const match = fields.find(f =>
          f.toLowerCase().includes(expected.key.toLowerCase()) ||
          expected.key.toLowerCase().includes(f.toLowerCase())
        );
        if (match) autoMapping[expected.key] = match;
      }
      setMapping(autoMapping);

      setStep("mapping");
      setError(null);
    } catch (err: any) {
      setError(err.message);
      setSuccess(null);
    }
  };

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const name = file.name;
    const extension = name.split('.').pop()?.toLowerCase();

    if (!['geojson', 'json', 'csv'].includes(extension || '')) {
      setError("Пожалуйста, выберите файл .geojson, .json или .csv");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      processFile(text, name, extension === 'csv' ? 'csv' : 'geojson');
    };
    reader.readAsText(file);
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const handleMappingChange = (expectedKey: string, value: string) => {
    setMapping(prev => ({ ...prev, [expectedKey]: value }));
  };

 const applyMappingAndFinish = () => {
  if (!rawGeoJSON) return;

  let finalFeatures = rawGeoJSON.features;

  if (fileType === 'csv') {
    if (!latField || !lngField) {
      setError("Пожалуйста, выберите поля для широты и долготы");
      return;
    }

    // Используем сохранённый csvText вместо localStorage
    const { headers, rows } = parseCSV(csvText);
    
    const latIndex = headers.indexOf(latField);
    const lngIndex = headers.indexOf(lngField);
    
    if (latIndex === -1 || lngIndex === -1) {
      setError("Не удалось найти выбранные колонки в CSV");
      return;
    }

    finalFeatures = rows.map((row, idx) => {
      const lat = parseFloat(row[latIndex]);
      const lng = parseFloat(row[lngIndex]);
      if (isNaN(lat) || isNaN(lng)) {
        throw new Error(`Неверные координаты в строке ${idx + 2}: lat=${row[latIndex]}, lng=${row[lngIndex]}`);
      }
      const props: any = {};
      headers.forEach((h, i) => { props[h] = row[i]; });
      return {
        type: "Feature",
        properties: props,
        geometry: { type: "Point", coordinates: [lng, lat] },
      };
    });
  }

  // Применяем маппинг свойств
  const mappedFeatures = finalFeatures.map((feature: any, idx: number) => {
    
    const newProps: any = { id: idx + 1 };
    for (const expected of EXPECTED_FIELDS) {
      const sourceField = mapping[expected.key];
      if (sourceField && feature.properties && feature.properties.hasOwnProperty(sourceField)) {
        newProps[expected.key] = feature.properties[sourceField];
      } else {
        newProps[expected.key] = expected.defaultValue;
      }
    }
    return { ...feature, properties: newProps };
  });

  const mappedGeoJSON = { type: "FeatureCollection", features: mappedFeatures };
  setFieldsData(mappedGeoJSON);
  setSuccess(`Загружено ${mappedFeatures.length} объектов`);

  setTimeout(() => {
    router.push(fileType === 'csv' ? "/analytics" : "/dashboard");
  }, 1000);
};

  const resetImport = () => {
    setStep("upload");
    setRawGeoJSON(null);
    setFileName(null);
    setAvailableFields([]);
    setMapping({});
    setLatField("");
    setLngField("");
    setError(null);
    setSuccess(null);
  };

  // Сохраняем исходный текст CSV для повторного парсинга при маппинге
  const [csvText, setCsvText] = useState<string>("");
  const processFileWrapper = (text: string, name: string, type: "geojson" | "csv") => {
    if (type === "csv") setCsvText(text);
    processFile(text, name, type);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-primary mb-6">Импорт датасета</h1>

      {step === "upload" && (
        <>
          <p className="text-foreground/70 mb-8">
            Загрузите GeoJSON или CSV файл. Для CSV будут автоматически определены разделители и предложено сопоставление координат.
          </p>
          <div
            className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
              dragActive ? "border-primary bg-primary-light/20" : "border-primary-light/50 bg-gray-50/50"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".geojson,.json,.csv"
              onChange={handleInputChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload size={48} className="mx-auto text-primary/60 mb-4" />
            <p className="text-lg font-medium text-foreground mb-2">
              Перетащите файл сюда или <span className="text-primary">выберите на компьютере</span>
            </p>
            <p className="text-sm text-foreground/50">Поддерживаются .geojson, .json, .csv</p>
          </div>
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Ошибка импорта</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </>
      )}

      {step === "mapping" && rawGeoJSON && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Сопоставление полей</h2>
              <p className="text-sm text-foreground/60">
                Файл: {fileName} ({fileType === 'csv' ? 'CSV' : 'GeoJSON'})
              </p>
            </div>
            <button onClick={resetImport} className="text-sm text-primary hover:underline">
              Загрузить другой файл
            </button>
          </div>

          {fileType === 'csv' && (
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <p className="font-medium text-blue-800 mb-2">Выберите колонки с координатами</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Широта (latitude)</label>
                  <select
                    value={latField}
                    onChange={(e) => setLatField(e.target.value)}
                    className="w-full rounded-lg border border-primary-light/50 bg-white px-3 py-2"
                  >
                    <option value="">-- Выберите поле --</option>
                    {availableFields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Долгота (longitude)</label>
                  <select
                    value={lngField}
                    onChange={(e) => setLngField(e.target.value)}
                    className="w-full rounded-lg border border-primary-light/50 bg-white px-3 py-2"
                  >
                    <option value="">-- Выберите поле --</option>
                    {availableFields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          <p className="text-foreground/70">Сопоставьте остальные поля с ожидаемыми.</p>

          <div className="bg-white rounded-xl border border-primary-light/30 overflow-hidden">
            <table className="w-full">
              <thead className="bg-primary-light/20">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Наше поле</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Поле из датасета</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Обязательное</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-light/20">
                {EXPECTED_FIELDS.map((field) => (
                  <tr key={field.key}>
                    <td className="px-4 py-3 text-sm font-medium">
                      {field.label}{field.required && <span className="text-red-500 ml-1">*</span>}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={mapping[field.key] || ""}
                        onChange={(e) => handleMappingChange(field.key, e.target.value)}
                        className="w-full max-w-xs rounded-lg border border-primary-light/50 bg-white px-3 py-2 text-sm"
                      >
                        <option value="">-- Не сопоставлять --</option>
                        {availableFields.map((af) => (
                          <option key={af} value={af}>{af}</option>
                        ))}
                      </select>
                      {!mapping[field.key] && (
                        <p className="text-xs text-foreground/50 mt-1">
                          По умолчанию: {String(field.defaultValue)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">{field.required ? "Да" : "Нет"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <button
              onClick={applyMappingAndFinish}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition"
            >
              Применить и перейти к {fileType === 'csv' ? 'аналитике' : 'карте'}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 mt-0.5" />
          <div>
            <p className="font-medium text-green-800">Успешно!</p>
            <p className="text-sm text-green-700">{success}</p>
            <p className="text-xs text-green-600 mt-1">
              Перенаправление на {fileType === 'csv' ? 'страницу аналитики' : 'карту'}...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}