// controllers/auth.controller.ts

import type { Request, Response } from 'express';
import { RegisterService } from '../../service/v1/register.service.js';
import { LoginService } from '../../service/v1/login.service.js';

export class AuthController {

    async register(req: Request, res: Response) {
        const user = await RegisterService.registerUser(req.body);

        return res.status(201).json({
            success: true,
            data: user,
        });
    }

    async login(req: Request, res: Response) {
        const { email, password } = req.body;

        const result = await LoginService.userloginService({ email, password });

        // set refresh token as httpOnly cookie
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            success: true,
            user: result.user,
            accessToken: result.accessToken,
        });
    }
}