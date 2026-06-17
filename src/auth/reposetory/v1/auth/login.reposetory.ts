import type{ user } from '../../../../../generated/prisma/index.js';

import type { IUserLogin } from "../../../types/userRegister.interface.ts";
import { prisma } from '../../../../../config/database.ts';
import { AppError } from '../../../../../middlewares/errorHandler.ts';
import bcrypt from 'bcrypt';
export const LoginRepository = {
    useLogin: async (data: IUserLogin): Promise<user> => {

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (!existingUser) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }   

    
    

    return existingUser as user;

}
    }   
