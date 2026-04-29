"use client";

import { useState } from "react";
import { mockFields, type MockField } from "@/data/mockField";
import { getYieldPrediction, type MlPredictionResponse } from "@/lib/mlService";
import { getAiConclusion, type AiConclusionResponse } from "@/lib/aiConclusion";

import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Select, SelectItem } from "@heroui/select";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";

export default function FieldAnalyzer() {
  const [selectedFieldId, setSelectedFieldId] = useState(
    mockFields[0].field_info.field_id,
  );

  const [mlResult, setMlResult] = useState<MlPredictionResponse | null>(null);
  const [aiResult, setAiResult] = useState<AiConclusionResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedField = mockFields.find(
    (field) => field.field_info.field_id === selectedFieldId,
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
        "Ошибка анализа. Проверь, что ML-service запущен на 8000, а AI-service на 8001.",
      );
    } finally {
      setLoading(false);
    }
  }

  const riskStyles =
    aiResult?.risk_level === "high"
      ? "bg-red-100 text-red-700 border-red-200"
      : aiResult?.risk_level === "medium"
        ? "bg-[#d9e1dc] text-[#17452d] border-[#cbd8d1]"
        : "bg-[#d9e1dc] text-[#17452d] border-[#cbd8d1]";

  return (
    <Card className="rounded-[32px] border border-[#d9e1dc] bg-white shadow-sm">
      <CardBody className="p-6 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <Chip
              variant="flat"
              className="mb-3 bg-[#d9e1dc] text-[#17452d] font-semibold"
            >
              AI / ML анализ
            </Chip>

            <h2 className="text-3xl font-bold text-black">Анализ поля</h2>

            <p className="mt-2 max-w-2xl text-base text-black/55">
              Выберите поле, отправьте агроданные в ML-service и получите
              прогноз урожайности вместе с AI-выводом по рискам.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-auto md:min-w-[440px] md:flex-row">
            <select
              value={selectedFieldId}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              className="
    h-12
    w-full
    rounded-xl
    border
    border-[#d9e1dc]
    bg-white
    px-4
    text-base
    font-medium
    text-black
    shadow-none
    outline-none
    transition-all
    hover:bg-[#f3f6f4]
    focus:border-[#17452d]
    focus:ring-2
    focus:ring-[#17452d]/10
    md:w-[280px]
  "
            >
              {mockFields.map((field) => (
                <option
                  key={field.field_info.field_id}
                  value={field.field_info.field_id}
                  className="bg-white text-black"
                >
                  {field.field_info.field_name} — {field.field_info.farmer_name}
                </option>
              ))}
            </select>

            <Button
              onPress={handleAnalyze}
              isLoading={loading}
              isDisabled={loading}
              radius="full"
              className="
                h-12
                bg-[#d9e1dc]
                px-6
                font-semibold
                text-[#17452d]
                shadow-none
                transition-all
                hover:bg-[#cbd8d1]
                hover:text-[#103821]
              "
            >
              {loading ? "Анализ..." : "Запустить"}
            </Button>
          </div>
        </div>

        <Divider className="my-7 bg-[#d9e1dc]" />

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-black">
                Информация о поле
              </h3>
              <p className="mt-1 text-sm text-black/50">
                Основные данные выбранного участка и заявки на субсидию.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Info label="Фермер" value={selectedField.field_info.farmer_name} />
            <Info label="Поле" value={selectedField.field_info.field_name} />
            <Info label="Регион" value={selectedField.field_info.region} />
            <Info
              label="Район"
              value={selectedField.field_info.district || "-"}
            />
            <Info label="Культура" value={selectedField.ml_input.crop_type} />
            <Info
              label="Тип субсидии"
              value={selectedField.field_info.subsidy_type || "-"}
            />
            <Info
              label="Сумма субсидии"
              value={`${selectedField.field_info.subsidy_amount?.toLocaleString(
                "ru-RU",
              )} ₸`}
            />
            <Info
              label="Прошлая урожайность"
              value={`${selectedField.ml_input.previous_year_yield} ц/га`}
            />
          </div>
        </section>

        <section className="mt-7 rounded-[28px] border border-[#d9e1dc] bg-[#eeeded]/60 p-5">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-black">Входные данные ML</h3>
            <p className="mt-1 text-sm text-black/50">
              Показатели, которые отправляются в модель прогнозирования
              урожайности.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
            <Info
              label="pH почвы"
              value={String(selectedField.ml_input.soil_ph)}
            />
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
            <Info label="Эрозия" value={selectedField.ml_input.erosion_risk} />
          </div>
        </section>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {mlResult && (
          <Card className="mt-7 rounded-[28px] border border-[#d9e1dc] bg-white shadow-sm">
            <CardBody className="p-6">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-black">
                    Результат ML-service
                  </h3>
                  <p className="mt-1 text-sm text-black/50">
                    Прогнозируемая урожайность выбранного поля.
                  </p>
                </div>

                <div className="rounded-3xl bg-[#d9e1dc] px-6 py-4 text-center">
                  <p className="text-4xl font-bold text-[#17452d]">
                    {mlResult.prediction.toFixed(2)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#17452d]/75">
                    ц/га
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {aiResult && (
          <Card className="mt-7 rounded-[28px] border border-[#d9e1dc] bg-white shadow-sm">
            <CardBody className="p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-black">
                    {aiResult.title}
                  </h3>

                  <p className="mt-2 text-sm text-black/50">
                    Коэффициент риска:{" "}
                    <span className="font-semibold text-[#17452d]">
                      {aiResult.risk_score}%
                    </span>
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit rounded-full border px-4 py-1.5 text-sm font-semibold ${riskStyles}`}
                >
                  {aiResult.risk_level}
                </span>
              </div>

              <p className="mt-5 leading-7 text-black/70">{aiResult.summary}</p>

              {aiResult.problems.length > 0 && (
                <div className="mt-6 rounded-2xl border border-[#d9e1dc] bg-[#eeeded]/50 p-5">
                  <p className="font-semibold text-black">
                    Обнаруженные проблемы:
                  </p>

                  <ul className="mt-3 space-y-2 text-sm text-black/70">
                    {aiResult.problems.map((problem) => (
                      <li key={problem} className="flex gap-2">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#17452d]" />
                        <span>{problem}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 rounded-2xl bg-[#d9e1dc] p-5">
                <p className="font-semibold text-[#17452d]">Рекомендация:</p>
                <p className="mt-2 leading-7 text-[#17452d]/80">
                  {aiResult.recommendation}
                </p>
              </div>
            </CardBody>
          </Card>
        )}
      </CardBody>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#d9e1dc] bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-black/45">{label}</p>
      <p className="mt-1 font-semibold text-black">{value}</p>
    </div>
  );
}
