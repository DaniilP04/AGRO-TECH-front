export type MlInputData = {
  average_daily_temperature: number;
  rainfall_mm: number;
  soil_moisture: number;
  soil_ph: number;
  nitrogen_content: number;
  phosphorus_content: number;
  potassium_content: number;
  soil_type: string;
  crop_type: string;
  fertilizer_amount: number;
  irrigation: string;
  erosion_risk: string;
  sunlight_hours: number;
  previous_year_yield: number;
};

export type FieldInfo = {
  field_id: string;
  field_name: string;
  farmer_name: string;
  region: string;
  district?: string;
  area_ha?: number;
  subsidy_type?: string;
  subsidy_amount?: number;
};

export type MockField = {
  field_info: FieldInfo;
  ml_input: MlInputData;
};

export const mockFields: MockField[] = [
  {
    field_info: {
      field_id: "field-001",
      field_name: "Поле №12",
      farmer_name: "ТОО АгроСевер",
      region: "Северо-Казахстанская область",
      district: "Кызылжарский район",
      area_ha: 500,
      subsidy_type: "Субсидия на удобрения",
      subsidy_amount: 12500000,
    },
    ml_input: {
      average_daily_temperature: 20,
      rainfall_mm: 300,
      soil_moisture: 0.3,
      soil_ph: 6.8,
      nitrogen_content: 50,
      phosphorus_content: 30,
      potassium_content: 40,
      soil_type: "loamy",
      crop_type: "wheat",
      fertilizer_amount: 100,
      irrigation: "yes",
      erosion_risk: "low",
      sunlight_hours: 8,
      previous_year_yield: 3,
    },
  },
  {
    field_info: {
      field_id: "field-002",
      field_name: "Поле №4",
      farmer_name: "КХ Береке",
      region: "Северо-Казахстанская область",
      district: "Аккайынский район",
      area_ha: 720,
      subsidy_type: "Субсидия на повышение урожайности",
      subsidy_amount: 9800000,
    },
    ml_input: {
      average_daily_temperature: 27,
      rainfall_mm: 120,
      soil_moisture: 0.18,
      soil_ph: 8.2,
      nitrogen_content: 22,
      phosphorus_content: 15,
      potassium_content: 20,
      soil_type: "sandy",
      crop_type: "barley",
      fertilizer_amount: 25,
      irrigation: "no",
      erosion_risk: "high",
      sunlight_hours: 10,
      previous_year_yield: 3.8,
    },
  },
  {
    field_info: {
      field_id: "field-003",
      field_name: "Поле №8",
      farmer_name: "ТОО Green Agro",
      region: "Северо-Казахстанская область",
      district: "Тайыншинский район",
      area_ha: 350,
      subsidy_type: "Субсидия на удобрения",
      subsidy_amount: 6200000,
    },
    ml_input: {
      average_daily_temperature: 22,
      rainfall_mm: 210,
      soil_moisture: 0.33,
      soil_ph: 6.2,
      nitrogen_content: 35,
      phosphorus_content: 24,
      potassium_content: 33,
      soil_type: "clay",
      crop_type: "flax",
      fertilizer_amount: 65,
      irrigation: "no",
      erosion_risk: "medium",
      sunlight_hours: 8.5,
      previous_year_yield: 2.6,
    },
  },
];