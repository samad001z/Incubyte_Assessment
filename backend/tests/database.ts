import { PrismaClient } from '@prisma/client';

export const db = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

beforeEach(async () => {
  const tables = await db.$queryRaw<{ name: string }[]>`
    SELECT name FROM sqlite_schema
    WHERE type = 'table' AND name NOT GLOB 'sqlite_*' AND name != '_prisma_migrations'
  `;

  if (!tables.length) return;
  await db.$transaction(async (tx) => {
    // Allow related rows to be deleted in any order within this transaction.
    await tx.$executeRaw`PRAGMA defer_foreign_keys = ON`;
    for (const { name } of tables) {
      const identifier = name.replaceAll('"', '""');
      await tx.$executeRawUnsafe(`DELETE FROM "${identifier}"`);
    }
  });
});

afterAll(async () => {
  await db.$disconnect();
});
