import AnalyzeFieldButton from "@/components/AnalyzeFieldButton";
import { mockField } from "@/data/mockField";

export default function aiConclusion() {
  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">
          Мониторинг субсидируемых полей
        </h1>

        <p className="mt-2 text-gray-600">
          Портал показывает состояние поля, коэффициенты аналитики и AI-вывод
          для государственного сотрудника.
        </p>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold">{mockField.field_name}</h2>
              <p className="text-gray-500">{mockField.farmer_name}</p>
            </div>

            <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
              Risk score: {mockField.risk_score}%
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Info label="Регион" value={mockField.region} />
            <Info label="Район" value={mockField.district || "-"} />
            <Info label="Культура" value={mockField.crop} />
            <Info label="Тип субсидии" value={mockField.subsidy_type} />
            <Info
              label="Сумма субсидии"
              value={`${mockField.subsidy_amount.toLocaleString("ru-RU")} ₸`}
            />
            <Info
              label="Площадь заявленная"
              value={`${mockField.declared_area_ha} га`}
            />
            <Info
              label="Площадь по кадастру"
              value={`${mockField.cadastre_area_ha} га`}
            />
            <Info
              label="Индекс растительности"
              value={String(mockField.vegetation_index)}
            />
          </div>

          <AnalyzeFieldButton field={mockField} />
        </div>
      </div>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}