import { Router } from 'express';
import * as usersController from './users.controller.js';

export const usersRouter = Router();

usersRouter.get('/me', usersController.getMe);
usersRouter.get('/subordinates', usersController.getSubordinates);
