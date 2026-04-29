import type { FieldInfo, MlInputData } from "@/data/mockField";

export type AiConclusionRequest = {
  field_info: FieldInfo;
  ml_input: MlInputData;
  prediction: number;
};

export type AiConclusionResponse = {
  field_id: string;
  risk_level: "low" | "medium" | "high";
  risk_score: number;
  title: string;
  summary: string;
  problems: string[];
  recommendation: string;
};

export async function getAiConclusion(
  data: AiConclusionRequest
): Promise<AiConclusionResponse> {
  const response = await fetch("http://localhost:8001/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Не удалось получить AI-вывод");
  }

  return response.json();
}