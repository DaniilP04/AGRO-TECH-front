import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const shipments = await prisma.shipment.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(shipments);
  } catch (error) {
    console.error('GET /api/shipments error:', error);
    return NextResponse.json({ error: 'Ошибка получения поставок' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const shipment = await prisma.shipment.create({
      data: {
        product: body.product,
        quantity: parseFloat(body.quantity),
        farmerName: body.farmerName,
        currentStage: body.currentStage || 'warehouse',
        expectedDate: body.expectedDate ? new Date(body.expectedDate) : null,
        notes: body.notes
      }
    });
    return NextResponse.json(shipment);
  } catch (error) {
    console.error('POST /api/shipments error:', error);
    return NextResponse.json({ error: 'Ошибка создания поставки' }, { status: 500 });
  }
}