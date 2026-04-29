import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // ← важно: await
    const body = await req.json();
    const { currentStage, status, alertTriggered } = body;

    const updated = await prisma.shipment.update({
      where: { id },
      data: {
        ...(currentStage && { currentStage }),
        ...(status && { status }),
        ...(alertTriggered !== undefined && { alertTriggered }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { error: 'Ошибка обновления поставки' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.shipment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Ошибка удаления поставки' },
      { status: 500 }
    );
  }
}