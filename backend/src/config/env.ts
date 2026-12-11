import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  dbPath: process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'event_booking.sqlite'),
  adminSecret: process.env.ADMIN_SECRET ?? 'EVENTHUB_ADMIN_2026'
};
