const stages = [
  { key: "warehouse", label: "Склад ЛПХ" },
  { key: "elevator", label: "Элеватор" },
  { key: "railcar", label: "Вагон" },
  { key: "port", label: "Порт" }
];

export default function ShipmentTimeline({ currentStage }: { currentStage: string }) {
  const currentIndex = stages.findIndex((s) => s.key === currentStage);

  return (
    <div className="flex items-center justify-between w-full py-2">
      {stages.map((stage, idx) => (
        <div key={stage.key} className="flex flex-col items-center flex-1">
          <div className="flex items-center w-full">
            {idx > 0 && (
              <div
                className={`flex-1 h-1 ${
                  idx <= currentIndex ? "bg-green-500" : "bg-gray-300"
                }`}
              />
            )}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                idx <= currentIndex ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              {idx + 1}
            </div>
            {idx < stages.length - 1 && (
              <div
                className={`flex-1 h-1 ${
                  idx < currentIndex ? "bg-green-500" : "bg-gray-300"
                }`}
              />
            )}
          </div>
          <span className="text-xs mt-1 text-center">{stage.label}</span>
        </div>
      ))}
    </div>
  );
}