import type{ user } from '../../../../../generated/prisma/index.js';

import type { IUserRegister } from '../../../types/userRegister.interface.js';
import { prisma } from '../../../../../config/database.js';
import { AppError } from '../../../../../middlewares/errorHandler.js';

export const RegisterRepository = {
  registerUser: async (data: IUserRegister): Promise<user> => {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new AppError('Email already in use', 409, 'EMAIL_IN_USE');
    }

    const payload = {
      email: data.email,
      password: data.password,
      conformPassword: (data as any).conformPassword,
      name: data.name ?? null,
    };

    const created = await prisma.user.create({ data: payload });
    return created as user;
  },
};
