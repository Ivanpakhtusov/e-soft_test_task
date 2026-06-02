import type { Request, Response, NextFunction } from 'express';
import * as usersService from './users.service.js';

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await usersService.getMe(req.user!.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getSubordinates(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const subordinates = await usersService.getSubordinates(req.user!.userId);
    res.json({ users: subordinates });
  } catch (err) {
    next(err);
  }
}
