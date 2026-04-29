import { NextRequest, NextResponse } from 'next/server';

const SH_CLIENT_ID = process.env.SH_CLIENT_ID;
const SH_CLIENT_SECRET = process.env.SH_CLIENT_SECRET;
const USE_MOCK = !SH_CLIENT_ID || !SH_CLIENT_SECRET;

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

async function getAccessToken() {
  if (!SH_CLIENT_ID || !SH_CLIENT_SECRET) throw new Error('Sentinel Hub credentials not set');
  const auth = Buffer.from(`${SH_CLIENT_ID}:${SH_CLIENT_SECRET}`).toString('base64');
  const res = await fetch('https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${auth}`,
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.access_token;
}

export async function POST(req: NextRequest) {
  const { polygon, from, to, fieldId } = await req.json();

  const generateMockTimeline = (startDate: string, endDate: string, fid: number) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeline: { date: string; ndvi: number }[] = [];
    const current = new Date(start);
    while (current <= end) {
      const ndvi = realisticNDVI(current.getFullYear(), current.getMonth() + 1, current.getDate(), fid);
      timeline.push({
        date: current.toISOString().split('T')[0],
        ndvi: Number(ndvi.toFixed(3)),
      });
      current.setDate(current.getDate() + 10);
    }
    return timeline;
  };

  if (USE_MOCK) {
    console.log(`🟡 Реалистичный мок NDVI для поля ${fieldId || 1}`);
    const timeline = generateMockTimeline(from, to, fieldId || 1);
    return NextResponse.json({ timeline });
  }

  try {
    const token = await getAccessToken();
    const fromISO = `${from}T00:00:00Z`;
    const toISO = `${to}T23:59:59Z`;

    const body = {
      input: {
        bounds: {
          geometry: polygon,
          properties: { crs: 'http://www.opengis.net/def/crs/EPSG/0/4326' },
        },
        data: [
          {
            dataFilter: {
              timeRange: { from: fromISO, to: toISO },
              maxCloudCoverage: 30,
            },
            type: 'sentinel-2-l2a',
          },
        ],
      },
      aggregation: {
        timeRange: { from: fromISO, to: toISO },
        aggregationInterval: { of: 'P10D' },
        evalscript: `
          //VERSION=3
          function setup() {
            return {
              input: ["B04", "B08", "SCL"],
              output: { bands: 1, sampleType: "FLOAT32" }
            };
          }
          function evaluatePixel(sample) {
            if ([8, 9, 10, 11].includes(sample.SCL)) {
              return [NaN];
            }
            return [(sample.B08 - sample.B04) / (sample.B08 + sample.B04)];
          }
        `,
      },
    };

    const res = await fetch('https://sh.dataspace.copernicus.eu/api/v1/statistics', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('❌ Sentinel Hub error:', res.status, errText);
      const timeline = generateMockTimeline(from, to, fieldId || 1);
      return NextResponse.json({ timeline, _fallback: true });
    }

    const data = await res.json();
    const timeline = data.data.map((item: any) => ({
      date: item.interval.from.substring(0, 10),
      ndvi: Number(item.outputs.default.bands.B0.stats.mean?.toFixed(3) || 0),
    }));

    return NextResponse.json({ timeline });
  } catch (err) {
    console.error('🔥 Ошибка NDVI API:', err);
    const timeline = generateMockTimeline(from, to, fieldId || 1);
    return NextResponse.json({ timeline, _fallback: true });
  }
}