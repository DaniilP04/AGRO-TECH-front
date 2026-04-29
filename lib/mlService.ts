import type { MlInputData } from "@/data/mockField";

export type MlPredictionResponse = {
  prediction: number;
  data: MlInputData;
};

export async function getYieldPrediction(
  mlInput: MlInputData
): Promise<MlPredictionResponse> {
  const response = await fetch("http://localhost:8000/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(mlInput),
  });

  if (!response.ok) {
    throw new Error("Не удалось получить прогноз ML-service");
  }

  return response.json();
}