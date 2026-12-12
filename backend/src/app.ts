import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import express from 'express';

const app = express();
const db = new PrismaClient();

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.sendStatus(200);
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  const passwordHash = await hash(password, 10);
  const user = await db.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, role: true },
  });

  res.status(201).json(user);
});

export default app;
