"use client";

import { useEffect, useState } from "react";
import ShipmentTable from "@/components/AuraTrack/ShipmentTable";
import ShipmentForm from "@/components/AuraTrack/ShipmentForm";
import { Shipment } from "@prisma/client";
import { Button } from "@heroui/react";

export default function LogisticsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/shipments");
      const data = await res.json();
      setShipments(data);
    } catch (error) {
      console.error("Ошибка загрузки поставок:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Поставки</h1>
        <Button
          onPress={() => setShowForm(!showForm)}
          radius="full"
          className="
    bg-[#d9e1dc] 
    text-[#17452d] 
    font-semibold 
    px-6 
    py-2 
    text-base
    shadow-none
    hover:bg-[#cbd8d1]
    hover:text-[#103821]
    transition-all
  "
        >
          {showForm ? "Закрыть" : "+ Новая поставка"}
        </Button>
      </div>

      {showForm && (
        <div className="mb-6">
          <ShipmentForm
            onSuccess={() => {
              fetchShipments();
              setShowForm(false);
            }}
          />
        </div>
      )}

      {loading ? (
        <p>Загрузка поставок...</p>
      ) : (
        <ShipmentTable shipments={shipments} onUpdate={fetchShipments} />
      )}
    </div>
  );
}
