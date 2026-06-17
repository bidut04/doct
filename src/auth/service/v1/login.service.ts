import bcrypt from 'bcrypt';
import { LoginRepository } from '../../reposetory/v1/auth/login.reposetory.js';
import type { user } from '../../../../generated/prisma/index.js';
import type { IUserLogin } from '../../types/userRegister.interface.js';
import { AppError } from '../../../../middlewares/errorHandler.js';
import jwt from 'jsonwebtoken';
import { prisma } from '../../../../config/database.js';

export type LoginResult = { user: user; accessToken: string; refreshToken: string };

export const LoginService = {
  userloginService: async (data: IUserLogin): Promise<LoginResult> => {
    const existingUser = await LoginRepository.useLogin(data);
    if (!existingUser) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await bcrypt.compare(data.password, existingUser.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const refreshToken = jwt.sign({ userId: existingUser.id }, process.env.REFRESH_TOKEN_SECRET as string, { expiresIn: '7d' });
    const accessToken = jwt.sign({ userId: existingUser.id }, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: '15m' });

    // persist refresh token to user record
    const updatedUser = await prisma.user.update({ where: { id: existingUser.id }, data: { refreshToken } });

    return {
      user: updatedUser,
      accessToken,
      refreshToken,
    };
  },
};
