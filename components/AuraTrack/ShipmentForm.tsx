"use client";

import { useState } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";

export default function ShipmentForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    product: "Пшеница",
    quantity: "",
    farmerName: "",
    currentStage: "warehouse",
    expectedDate: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await fetch("/api/shipments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      onSuccess();
    } catch (error) {
      console.error("Ошибка создания:", error);
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full h-14 rounded-xl border border-black/10 bg-[#f9faf8] px-4 text-base text-black outline-none transition-all placeholder:text-black/40 focus:border-[#17452d] focus:ring-2 focus:ring-[#17452d]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-black/80";

  return (
    <Card className="mb-6 rounded-[28px] border border-black/5 bg-white shadow-sm">
      <CardBody className="p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-bold text-black">Новая поставка</h2>
            <p className="mt-2 text-base text-black/50">
              Заполните данные о продукте, хозяйстве и ожидаемой дате поставки.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Продукт</label>
              <select
                value={formData.product}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    product: e.target.value,
                  }))
                }
                className={fieldClass}
              >
                <option value="Пшеница">Пшеница</option>
                <option value="Ячмень">Ячмень</option>
                <option value="Лён">Лён</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Объём (тонн)</label>
              <input
                type="number"
                required
                placeholder="Например: 88"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: e.target.value,
                  }))
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Хозяйство</label>
              <input
                type="text"
                required
                placeholder='Например: ТОО "Чайкин"'
                value={formData.farmerName}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    farmerName: e.target.value,
                  }))
                }
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Ожидаемая дата</label>
              <input
                type="date"
                value={formData.expectedDate}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    expectedDate: e.target.value,
                  }))
                }
                className={fieldClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Заметки</label>
              <textarea
                placeholder="Дополнительная информация о поставке"
                value={formData.notes}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
                rows={4}
                className="
                  w-full resize-none rounded-xl border border-black/10
                  bg-[#f9faf8] px-4 py-3 text-base text-black
                  outline-none transition-all placeholder:text-black/40
                  focus:border-[#17452d] focus:ring-2 focus:ring-[#17452d]/10
                "
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={loading}
              isDisabled={loading}
              radius="full"
              className="
                h-12
                bg-[#d9e1dc]
                px-8
                text-lg
                font-semibold
                text-[#17452d]
                shadow-none
                transition-all
                hover:bg-[#cbd8d1]
              "
            >
              {loading ? "Создание..." : "Создать поставку"}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}