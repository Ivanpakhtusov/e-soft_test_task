import type { Request, Response, NextFunction } from 'express';
import { createTaskSchema, updateTaskSchema } from './tasks.schemas.js';
import * as tasksService from './tasks.service.js';
import { idParamSchema } from '../../shared/schemas.js';

function parseTaskId(req: Request): string {
  return idParamSchema.parse({ id: req.params.id }).id;
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tasks = await tasksService.listTasks(req.user!.userId);
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const task = await tasksService.getTaskById(req.user!.userId, parseTaskId(req));
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = createTaskSchema.parse(req.body);
    const task = await tasksService.createTask(req.user!.userId, body);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = updateTaskSchema.parse(req.body);
    const task = await tasksService.updateTask(req.user!.userId, parseTaskId(req), body);
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await tasksService.deleteTask(req.user!.userId, parseTaskId(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
