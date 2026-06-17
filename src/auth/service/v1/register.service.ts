import bcrypt from 'bcrypt';
import { prisma } from '../../../../config/database.js';
import type{ user } from '../../../../generated/prisma/index.js';
import type { IUserRegister } from '../../types/userRegister.interface.js';
import { AppError } from '../../../../middlewares/errorHandler.js';

const SALT_ROUNDS = 10;

export const RegisterService = {
  registerUser: async (data: IUserRegister): Promise<user> => {
    if (data.password !== data.conformPassword) {
      throw new AppError('Passwords do not match', 400, 'PASSWORD_MISMATCH');
    }
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new AppError('Email already in use', 409, 'EMAIL_IN_USE');
    }
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const payload = {
      email: data.email,
      password: hashedPassword,
      conformPassword: hashedPassword,
      name: data.name ?? null,
    };
    const newUser = await prisma.user.create({ data: payload });

    return newUser;
  }
};
