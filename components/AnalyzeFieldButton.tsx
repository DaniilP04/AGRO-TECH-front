"use client";

import { useState } from "react";
import {
  getAiConclusion,
  type AiConclusionResponse,
  type FieldAnalyticsInput,
} from "@/lib/aiConclusion";

type Props = {
  field: FieldAnalyticsInput;
};

export default function AnalyzeFieldButton({ field }: Props) {
  const [loading, setLoading] = useState(false);
  const [conclusion, setConclusion] = useState<AiConclusionResponse | null>(
    null
  );
  const [error, setError] = useState("");

  async function handleAnalyze() {
    try {
      setLoading(true);
      setError("");

      const result = await getAiConclusion(field);

      setConclusion(result);
    } catch (err) {
      console.error(err);
      setError("Не удалось получить вывод");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="rounded-xl bg-green-700 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Анализируем..." : "Получить вывод"}
      </button>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {conclusion && (
        <div className="mt-4 rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Уровень риска: {conclusion.risk_level}
          </p>

          <h3 className="mt-1 text-lg font-bold">{conclusion.title}</h3>

          <p className="mt-3 text-sm text-gray-700">{conclusion.summary}</p>

          {conclusion.problems.length > 0 && (
            <div className="mt-4">
              <p className="font-semibold">Обнаруженные отклонения:</p>

              <ul className="mt-2 list-disc pl-5 text-sm text-gray-700">
                {conclusion.problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 rounded-xl bg-gray-50 p-3">
            <p className="font-semibold">Рекомендация:</p>
            <p className="text-sm text-gray-700">
              {conclusion.recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}