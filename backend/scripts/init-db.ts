import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';

async function initialize(file: string, expectedUrl: string) {
  const { DATABASE_URL } = parse(readFileSync(file));
  if (DATABASE_URL !== expectedUrl) {
    throw new Error(`Expected DATABASE_URL="${expectedUrl}" in ${file}`);
  }

  const db = new PrismaClient({ datasourceUrl: DATABASE_URL });
  try {
    // Persist a SQLite header even before the schema has any tables.
    await db.$queryRaw`PRAGMA journal_mode = WAL`;
    console.log(`Initialized ${DATABASE_URL}`);
  } finally {
    await db.$disconnect();
  }
}

async function main() {
  await initialize('.env', 'file:./dev.db');
  await initialize('.env.test', 'file:./test.db');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
