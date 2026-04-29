import FieldAnalyzer from "@/components/FieldAnalyzer";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">
          Мониторинг субсидируемых полей
        </h1>

        <p className="mt-2 text-gray-600">
          Система прогнозирует урожайность поля с помощью ML-модели и формирует
          понятный AI-вывод для государственного сотрудника.
        </p>

        <div className="mt-8">
          <FieldAnalyzer />
        </div>
      </div>
    </main>
  );
}