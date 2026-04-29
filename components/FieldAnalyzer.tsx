"use client";

import { useState } from "react";
import { mockFields, type MockField } from "@/data/mockField";
import { getYieldPrediction, type MlPredictionResponse } from "@/lib/mlService";
import {
  getAiConclusion,
  type AiConclusionResponse,
} from "@/lib/aiConclusion";

export default function FieldAnalyzer() {
  const [selectedFieldId, setSelectedFieldId] = useState(
    mockFields[0].field_info.field_id
  );

  const [mlResult, setMlResult] = useState<MlPredictionResponse | null>(null);
  const [aiResult, setAiResult] = useState<AiConclusionResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedField = mockFields.find(
    (field) => field.field_info.field_id === selectedFieldId
  ) as MockField;

  async function handleAnalyze() {
    try {
      setLoading(true);
      setError("");
      setMlResult(null);
      setAiResult(null);

      const predictionResult = await getYieldPrediction(selectedField.ml_input);

      setMlResult(predictionResult);

      const conclusionResult = await getAiConclusion({
        field_info: selectedField.field_info,
        ml_input: selectedField.ml_input,
        prediction: predictionResult.prediction,
      });

      setAiResult(conclusionResult);
    } catch (err) {
      console.error(err);
      setError(
        "Ошибка анализа. Проверь, что ML-service запущен на 8000, а AI-service на 8001."
      );
    } finally {
      setLoading(false);
    }
  }

  const riskClass =
    aiResult?.risk_level === "high"
      ? "bg-red-100 text-red-700"
      : aiResult?.risk_level === "medium"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-green-100 text-green-700";

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Анализ поля</h2>
          <p className="mt-1 text-sm text-gray-500">
            Выберите поле, отправьте данные в ML-service и получите AI-вывод.
          </p>
        </div>

        <div className="flex gap-3">
          <select
            value={selectedFieldId}
            onChange={(e) => setSelectedFieldId(e.target.value)}
            className="rounded-xl border px-4 py-2"
          >
            {mockFields.map((field) => (
              <option
                key={field.field_info.field_id}
                value={field.field_info.field_id}
              >
                {field.field_info.field_name} — {field.field_info.farmer_name}
              </option>
            ))}
          </select>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="rounded-xl bg-green-700 px-5 py-2 text-white disabled:opacity-50"
          >
            {loading ? "Анализ..." : "Запустить анализ"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Info label="Фермер" value={selectedField.field_info.farmer_name} />
        <Info label="Поле" value={selectedField.field_info.field_name} />
        <Info label="Регион" value={selectedField.field_info.region} />
        <Info label="Район" value={selectedField.field_info.district || "-"} />
        <Info label="Культура" value={selectedField.ml_input.crop_type} />
        <Info
          label="Тип субсидии"
          value={selectedField.field_info.subsidy_type || "-"}
        />
        <Info
          label="Сумма субсидии"
          value={`${selectedField.field_info.subsidy_amount?.toLocaleString(
            "ru-RU"
          )} ₸`}
        />
        <Info
          label="Прошлая урожайность"
          value={`${selectedField.ml_input.previous_year_yield} ц/га`}
        />
      </div>

      <div className="mt-6 rounded-2xl bg-gray-50 p-5">
        <h3 className="font-bold">Входные данные ML</h3>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <Info
            label="Температура"
            value={`${selectedField.ml_input.average_daily_temperature} °C`}
          />
          <Info
            label="Осадки"
            value={`${selectedField.ml_input.rainfall_mm} мм`}
          />
          <Info
            label="Влажность почвы"
            value={String(selectedField.ml_input.soil_moisture)}
          />
          <Info label="pH почвы" value={String(selectedField.ml_input.soil_ph)} />
          <Info
            label="Азот"
            value={String(selectedField.ml_input.nitrogen_content)}
          />
          <Info
            label="Фосфор"
            value={String(selectedField.ml_input.phosphorus_content)}
          />
          <Info
            label="Калий"
            value={String(selectedField.ml_input.potassium_content)}
          />
          <Info
            label="Удобрения"
            value={`${selectedField.ml_input.fertilizer_amount} кг/га`}
          />
          <Info
            label="Эрозия"
            value={selectedField.ml_input.erosion_risk}
          />
        </div>
      </div>

      {error && <p className="mt-5 text-sm text-red-600">{error}</p>}

      {mlResult && (
        <div className="mt-6 rounded-2xl border bg-white p-5">
          <h3 className="font-bold">Результат ML-service</h3>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {mlResult.prediction.toFixed(2)} ц/га
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Прогнозируемая урожайность
          </p>
        </div>
      )}

      {aiResult && (
        <div className="mt-6 rounded-2xl border bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">{aiResult.title}</h3>
              <p className="mt-1 text-sm text-gray-500">
                Коэффициент риска: {aiResult.risk_score}%
              </p>
            </div>

            <span className={`rounded-full px-3 py-1 text-sm ${riskClass}`}>
              {aiResult.risk_level}
            </span>
          </div>

          <p className="mt-4 text-gray-700">{aiResult.summary}</p>

          {aiResult.problems.length > 0 && (
            <div className="mt-5">
              <p className="font-semibold">Обнаруженные проблемы:</p>

              <ul className="mt-2 list-disc pl-5 text-sm text-gray-700">
                {aiResult.problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">Рекомендация:</p>
            <p className="mt-1 text-sm text-gray-700">
              {aiResult.recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 font-semibold text-gray-900">{value}</p>
    </div>
  );
}