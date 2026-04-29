export type FieldAnalyticsInput = {
  field_id: string;

  farmer_name: string;
  farmer_bin?: string | null;

  field_name: string;
  region: string;
  district?: string | null;
  crop: string;

  subsidy_type: string;
  subsidy_amount: number;

  declared_area_ha: number;
  cadastre_area_ha: number;

  vegetation_index: number;
  soil_quality: number;
  degradation_risk: number;

  rainfall_percent: number;
  yield_compared_to_region: number;

  cadastre_match: boolean;
  subsidy_rules_match: boolean;

  risk_score: number;

  ml_prediction?: string | null;
  ml_confidence?: number | null;
};

export type AiConclusionResponse = {
  field_id: string;
  risk_level: "low" | "medium" | "high";
  title: string;
  summary: string;
  problems: string[];
  recommendation: string;
};

export async function getAiConclusion(
  fieldData: FieldAnalyticsInput
): Promise<AiConclusionResponse> {
  const response = await fetch("http://localhost:8001/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(fieldData),
  });

  if (!response.ok) {
    throw new Error("Не удалось получить AI-вывод");
  }

  return response.json();
}