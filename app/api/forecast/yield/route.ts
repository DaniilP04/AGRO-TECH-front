import { NextRequest, NextResponse } from 'next/server';

function predictYield(
  avgNdvi: number,
  precip: number,
  temp: number,
  crop: string
): number {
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

export async function POST(req: NextRequest) {
  const { ndviSeries, crop, weather } = await req.json();

  if (!ndviSeries || ndviSeries.length === 0) {
    return NextResponse.json({ error: 'Нет данных NDVI' }, { status: 400 });
  }

  const avgNdvi =
    ndviSeries.reduce((sum: number, d: any) => sum + d.ndvi, 0) / ndviSeries.length;

  const precip = weather?.precip ?? 30;
  const temp = weather?.temp ?? 22;

  const yieldEstimate = predictYield(avgNdvi, precip, temp, crop);

  return NextResponse.json({
    yield: yieldEstimate.toFixed(1),
    unit: 'ц/га',
    avgNdvi: avgNdvi.toFixed(3),
    rainfall: precip,
    temperature: temp,
    crop: crop,
    confidence: 0.82,
  });
}