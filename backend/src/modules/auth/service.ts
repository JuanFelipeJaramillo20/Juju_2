import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import * as authRepository from './repository';
import { User } from './model';

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = '1h';

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  sub: number;
  email: string;
}

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function register(input: RegisterInput) {
  const { email, password, fullName } = input;

  if (!email || !email.includes('@')) {
    throw createError('Correo inválido', 400);
  }

  if (!password || password.length < 6) {
    throw createError('La contraseña debe tener al menos 6 caracteres', 400);
  }

  if (!fullName || fullName.trim().length === 0) {
    throw createError('El nombre completo es obligatorio', 400);
  }

  const existing = await authRepository.findByEmail(email);
  if (existing) {
    throw createError('El correo ya está registrado', 400);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await authRepository.createUser({
    email,
    passwordHash,
    fullName,
  });

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    isVerified: user.isVerified,
  };
}

export async function login(input: LoginInput) {
  const { email, password } = input;

  const user = await authRepository.findByEmail(email);
  if (!user) {
    throw createError('Credenciales inválidas', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw createError('Credenciales inválidas', 401);
  }

  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isVerified: user.isVerified,
    },
  };
}

export async function verifyEmail(email: string) {
  if (!email) {
    throw createError('Email requerido para verificación', 400);
  }

  const updated = await authRepository.markUserVerified(email);
  if (!updated) {
    throw createError('Usuario no encontrado para verificación', 404);
  }

  return {
    id: updated.id,
    email: updated.email,
    isVerified: updated.isVerified,
  };
}

export async function getUserById(id: number): Promise<User | null> {
  return authRepository.findById(id);
}
