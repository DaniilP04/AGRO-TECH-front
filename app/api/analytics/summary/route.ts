import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// -- Вспомогательные функции (без изменений) --
function realisticNDVI(year: number, month: number, day: number, fieldId: number): number {
  const isGrowingSeason = month >= 4 && month <= 9;
  if (!isGrowingSeason) {
    return 0.12 + Math.random() * 0.08;
  }
  const dayOfYear = new Date(year, month - 1, day).getTime();
  const startSeason = new Date(year, 3, 1).getTime();
  const endSeason = new Date(year, 8, 31).getTime();
  const progress = Math.max(0, Math.min(1, (dayOfYear - startSeason) / (endSeason - startSeason)));
  const seasonalFactor = Math.sin(progress * Math.PI);
  const base = 0.35 + (fieldId % 7) * 0.07 + Math.random() * 0.1;
  return Math.min(0.92, Math.max(0.1, base + seasonalFactor * 0.35));
}

function generateYearlyNDVI(year: number, fieldId: number): { date: string; ndvi: number }[] {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const timeline: { date: string; ndvi: number }[] = [];
  const current = new Date(start);
  while (current <= end) {
    const ndvi = realisticNDVI(
      current.getFullYear(),
      current.getMonth() + 1,
      current.getDate(),
      fieldId
    );
    timeline.push({
      date: current.toISOString().split('T')[0],
      ndvi: Number(ndvi.toFixed(3)),
    });
    current.setDate(current.getDate() + 10);
  }
  return timeline;
}

function predictYield(avgNdvi: number, precip: number, temp: number, crop: string): number {
  const cropFactors: Record<string, number> = {
    'Пшеница': 38,
    'Пшеница яровая': 38,
    'Пшеница озимая': 40,
    'Ячмень': 32,
    'Лён': 14,
    'Лён масличный': 15,
    'Подсолнечник': 20,
    'Рапс': 18,
    'Кукуруза': 45,
    'Соя': 25,
    'Гречиха': 22,
    'Просо': 20,
    'Овёс': 28,
    'Горох': 24,
    'Нут': 20,
    'Чечевица': 16,
    'Сорго': 30,
  };
  const factor = cropFactors[crop] || 30;
  const rainBonus = precip * 0.07;
  const heatPenalty = temp > 28 ? (temp - 28) * 0.4 : 0;
  let yieldVal = factor * avgNdvi + rainBonus - heatPenalty;
  return Math.max(5, Math.round(yieldVal * 10) / 10);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString(), 10);

  // Загружаем GeoJSON из файловой системы
  let fieldsData: any = { type: 'FeatureCollection', features: [] };
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'sko-fields.geojson');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    fieldsData = JSON.parse(rawData);
  } catch (e) {
    console.error('Ошибка чтения GeoJSON:', e);
  }

  const features = fieldsData?.features || [];

  // Получаем реальную погоду для центра региона (Петропавловск)
  const lat = 54.875;
  const lng = 69.15;
  const date = `${year}0701`;
  let weather = { temp: 20, precip: 50 };
  try {
    const nasaRes = await fetch(
      `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR&community=AG&longitude=${lng}&latitude=${lat}&start=${date}&end=${date}&format=JSON`
    );
    if (nasaRes.ok) {
      const data = await nasaRes.json();
      const daily = data.properties?.parameter;
      if (daily) {
        weather.temp = daily.T2M?.[date] ?? 20;
        weather.precip = daily.PRECTOTCORR?.[date] ?? 50;
      }
    }
  } catch (e) {
    // Оставляем значения по умолчанию
  }

  const fieldsSummary: any[] = [];
  let totalNdvi = 0;
  let totalYield = 0;
  let anomaliesCount = 0;
  const monthlyYield: Record<string, number[]> = {};

  for (const feature of features) {
    const props = feature.properties;
    const id = props.id || 1;
    const crop = props.crop || 'Не указано';
    const areaHa = props.area_ha || 1;
    const subsidyStatus = props.subsidy_status || 'Активна';

    const ndviSeries = generateYearlyNDVI(year, id);
    const avgNdvi = ndviSeries.reduce((sum, d) => sum + d.ndvi, 0) / ndviSeries.length;
    const yieldEst = predictYield(avgNdvi, weather.precip, weather.temp, crop);

    if (yieldEst < 10) anomaliesCount++;

    totalNdvi += avgNdvi;
    totalYield += yieldEst;

    fieldsSummary.push({
      id,
      name: props.name || `Поле ${id}`,
      crop,
      area_ha: areaHa,
      subsidy_status: subsidyStatus,
      avgNdvi: avgNdvi.toFixed(3),
      yield: yieldEst,
    });

    // Сбор данных для тренда
    const monthlyAgg: Record<string, number[]> = {};
    ndviSeries.forEach((point) => {
      const month = point.date.slice(0, 7);
      if (!monthlyAgg[month]) monthlyAgg[month] = [];
      monthlyAgg[month].push(point.ndvi);
    });
    for (const [month, values] of Object.entries(monthlyAgg)) {
      if (!monthlyYield[month]) monthlyYield[month] = [];
      monthlyYield[month].push(values.reduce((a, b) => a + b, 0) / values.length);
    }
  }

  // Формируем тренд
  const yieldTrend = Object.entries(monthlyYield)
    .map(([month, ndvis]) => {
      const avgMonthlyNdvi = ndvis.reduce((a, b) => a + b, 0) / ndvis.length;
      return {
        month,
        yield: predictYield(avgMonthlyNdvi, weather.precip, weather.temp, 'Пшеница'),
      };
    })
    .sort((a, b) => a.month.localeCompare(b.month));

  const totalFields = features.length;
  const totalArea = features.reduce((sum: number, f: any) => sum + (f.properties.area_ha || 0), 0);

  return NextResponse.json({
    totalFields,
    totalArea,
    avgNdvi: totalFields > 0 ? (totalNdvi / totalFields).toFixed(3) : '0',
    avgYield: totalFields > 0 ? (totalYield / totalFields).toFixed(1) : '0',
    anomaliesCount,
    fields: fieldsSummary,
    yieldTrend,
    weather,
    year,
  });
}