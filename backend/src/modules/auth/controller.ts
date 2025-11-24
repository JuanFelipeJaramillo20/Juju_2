import { Request, Response, NextFunction } from 'express';
import * as authService from './service';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password, fullName } = req.body;
    const result = await authService.register({ email, password, fullName });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email } = req.query;

    const emailStr = typeof email === 'string' ? email : '';

    const result = await authService.verifyEmail(emailStr);

    res.json({
      message: 'Correo verificado correctamente',
      user: result,
    });
  } catch (error) {
    next(error);
  }
}
