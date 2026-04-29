import type { FieldAnalyticsInput } from "@/lib/aiConclusion";

export const mockField: FieldAnalyticsInput = {
  field_id: "field-001",

  farmer_name: "ТОО АгроСевер",
  farmer_bin: "123456789012",

  field_name: "Поле №12",
  region: "Северо-Казахстанская область",
  district: "Кызылжарский район",
  crop: "Пшеница",

  subsidy_type: "Субсидия на удобрения",
  subsidy_amount: 12500000,

  declared_area_ha: 700,
  cadastre_area_ha: 430,

  vegetation_index: 0.31,
  soil_quality: 0.44,
  degradation_risk: 0.58,

  rainfall_percent: 91,
  yield_compared_to_region: 0.38,

  cadastre_match: false,
  subsidy_rules_match: true,

  risk_score: 82,

  ml_prediction: "suspicious",
  ml_confidence: 0.87,
};