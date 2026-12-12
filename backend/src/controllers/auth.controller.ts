import type { Request, Response } from 'express';
import { getUserProfile, loginUser, registerUser } from '../services/auth.service';

export async function getMe(req: Request, res: Response) {
  res.json(await getUserProfile(req.userId!));
}

export async function register(req: Request, res: Response) {
  const { name, email, password } = req.body;
  const user = await registerUser({ name, email, password });
  res.status(201).json(user);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const token = await loginUser(email, password);
  res.json({ token });
}
