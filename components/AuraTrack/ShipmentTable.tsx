"use client";

import { Shipment } from "@prisma/client";
import ShipmentTimeline from "./ShipmentTimeline";
import { useState, Fragment } from "react";
import { ChevronRight, Eye, EyeOff, Loader2, AlertTriangle, Calendar, Package, User, MapPin } from "lucide-react";

const stageLabels: Record<string, string> = {
  warehouse: "Склад ЛПХ",
  elevator: "Элеватор",
  railcar: "Вагон",
  port: "Порт",
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  IN_TRANSIT: "bg-blue-50 text-blue-700 border-blue-200",
  DELIVERED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

interface Props {
  shipments: Shipment[];
  onUpdate: () => void;
}

const isOverdue = (shipment: Shipment): boolean => {
  if (!shipment.expectedDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expected = new Date(shipment.expectedDate);
  return expected < today && shipment.status !== "DELIVERED" && shipment.status !== "CANCELLED";
};

export default function ShipmentTable({ shipments, onUpdate }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const advanceStage = async (id: string, currentStage: string) => {
    const stages = ["warehouse", "elevator", "railcar", "port"];
    const currentIdx = stages.indexOf(currentStage);
    if (currentIdx === stages.length - 1) {
      alert("Поставка уже доставлена");
      return;
    }
    const nextStage = stages[currentIdx + 1];
    const newStatus = nextStage === "port" ? "DELIVERED" : "IN_TRANSIT";

    setUpdatingId(id);
    try {
      const res = await fetch(`/api/shipments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentStage: nextStage, status: newStatus }),
      });
      if (!res.ok) {
        let errorMessage = "Не удалось обновить этап";
        try {
          const errorData = await res.json();
          errorMessage = errorData.error || errorMessage;
        } catch {}
        alert(`Ошибка: ${errorMessage}`);
        return;
      }
      onUpdate();
    } catch (error) {
      alert("Сетевая ошибка при обновлении");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="overflow-x-auto border border-primary-light/30 rounded-xl shadow-sm bg-white">
      <table className="min-w-full divide-y divide-primary-light/20">
        <thead className="bg-primary-light/10">
          <tr>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">ID</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Продукт</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Объём (т)</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Хозяйство</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Этап</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Статус</th>
            <th className="px-5 py-4 text-left text-xs font-semibold text-primary-dark uppercase tracking-wider">Действия</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-primary-light/20">
          {shipments.map((s) => {
            const isUpdating = updatingId === s.id;
            const overdue = isOverdue(s);
            return (
              <Fragment key={s.id}>
                <tr
                  className={`transition-colors ${
                    overdue ? "bg-red-50/70 hover:bg-red-100/70" : "hover:bg-primary-light/10"
                  }`}
                >
                  <td className="px-5 py-4 text-sm font-mono text-foreground/80">{s.id.slice(-6)}</td>
                  <td className="px-5 py-4 text-sm font-medium">{s.product}</td>
                  <td className="px-5 py-4 text-sm">{s.quantity}</td>
                  <td className="px-5 py-4 text-sm">{s.farmerName}</td>
                  <td className="px-5 py-4 text-sm">{stageLabels[s.currentStage]}</td>
                  <td className="px-5 py-4 text-sm">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusColors[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                        className="p-1.5 rounded-full hover:bg-primary-light/30 text-primary-dark transition"
                        title={expandedId === s.id ? "Скрыть детали" : "Показать детали"}
                      >
                        {expandedId === s.id ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                      {s.status !== "DELIVERED" && s.status !== "CANCELLED" && (
                        <button
                          onClick={() => advanceStage(s.id, s.currentStage)}
                          disabled={isUpdating}
                          className="p-1.5 rounded-full hover:bg-accent/20 text-accent transition disabled:opacity-50"
                          title="Следующий этап"
                        >
                          {isUpdating ? <Loader2 size={18} className="animate-spin" /> : <ChevronRight size={18} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {expandedId === s.id && (
                  <tr>
                    <td colSpan={7} className="px-5 py-4 bg-primary-light/5">
                      <ShipmentTimeline currentStage={s.currentStage} />
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-foreground/70">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-primary" />
                          <span>Создана: {new Date(s.createdAt).toLocaleDateString()}</span>
                        </div>
                        {s.expectedDate && (
                          <div className="flex items-center gap-2">
                            <AlertTriangle
                              size={16}
                              className={overdue ? "text-red-600" : "text-foreground/40"}
                            />
                            <span className={overdue ? "text-red-600 font-medium" : ""}>
                              Ожидаемая дата: {new Date(s.expectedDate).toLocaleDateString()}
                              {overdue && " — ПРОСРОЧЕНА"}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Package size={16} className="text-primary" />
                          <span>Продукт: {s.product}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-primary" />
                          <span>Хозяйство: {s.farmerName}</span>
                        </div>
                        {s.notes && (
                          <div className="col-span-full flex items-start gap-2 mt-1">
                            <MapPin size={16} className="text-primary mt-0.5" />
                            <span className="italic">{s.notes}</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}