import 'dotenv/config';
import { hash } from 'bcryptjs';
import { db } from '../src/lib/prisma';

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || !email || !password?.trim()) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.');
  }

  const passwordHash = await hash(password, 10);
  const data = { name, passwordHash, role: 'ADMIN' };
  await db.user.upsert({
    where: { email },
    create: { email, ...data },
    update: data,
  });
  console.log('Admin account created or updated.');
}

seedAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
