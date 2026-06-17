import { PrismaClient } from '../generated/prisma/client.js';
import { logger } from '../utils/logger.ts';

// Prisma will read DATABASE_URL from the environment (validateEnv already enforces it)
export const prisma = new PrismaClient();

export async function connectDatabase(): Promise<void> {
  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl || !/^postgres(?:ql)?:\/\//i.test(dbUrl)) {
      logger.warn('Skipping Prisma connect: invalid or missing DATABASE_URL');
      return;
    }

    await prisma.$connect();
    logger.info('Prisma client connected');
  } catch (error) {
    logger.error('Prisma connection error', error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect();
    logger.info('Prisma client disconnected');
  } catch (error) {
    logger.error('Error disconnecting Prisma client', error);
  }
}
