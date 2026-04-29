import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.shipment.createMany({
    data: [
      {
        product: 'Пшеница',
        quantity: 120,
        farmerName: 'КХ Рассвет',
        currentStage: 'warehouse',
        expectedDate: new Date('2025-08-15'),
        notes: 'Субсидированная партия',
      },
      {
        product: 'Ячмень',
        quantity: 85,
        farmerName: 'ТОО Северное',
        currentStage: 'elevator',
        status: 'IN_TRANSIT',
        expectedDate: new Date('2025-07-30'),
      },
      {
        product: 'Лён',
        quantity: 40,
        farmerName: 'КХ Ишим',
        currentStage: 'port',
        status: 'DELIVERED',
        expectedDate: new Date('2025-07-10'),
      },
    ],
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());