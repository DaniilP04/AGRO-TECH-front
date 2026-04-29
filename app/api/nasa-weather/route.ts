import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const date = searchParams.get('date'); // YYYYMMDD

  if (!lat || !lng || !date) {
    return NextResponse.json({ error: 'Нужны параметры lat, lng, date' }, { status: 400 });
  }

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR&community=AG&longitude=${lng}&latitude=${lat}&start=${date}&end=${date}&format=JSON`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    const daily = data.properties?.parameter;
    if (!daily) throw new Error('Нет данных');
    const temp = daily.T2M?.[date];
    const precip = daily.PRECTOTCORR?.[date];

    return NextResponse.json({ date, temp, precip });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка получения данных NASA' }, { status: 500 });
  }
}