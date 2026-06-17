import  { Router} from 'express';
import  type {Request, Response, NextFunction } from 'express';

import { AuthController } from '../../controller/v1/registration.controller.js';

const router = Router();
const controller = new AuthController();

const wrap = (fn: (req: Request, res: Response) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

router.post('/register', wrap((req, res) => controller.register(req, res)));
router.post('/login', wrap((req, res) => controller.login(req, res)));

export default router;
