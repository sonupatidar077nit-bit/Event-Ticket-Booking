import cors from 'cors';
import express, { Express } from 'express';
import { AuthController } from './controllers/authController';
import { AppDatabase } from './db/database';
import { authenticate } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorMiddleware';
import { UserRepository } from './repositories/userRepository';
import { createAuthRoutes } from './routes/authRoutes';
import { AuthService } from './services/authService';

/**
 * Builds and configures the Express application with injected database dependencies.
 */
export function createApp(db: AppDatabase): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  const userRepo = new UserRepository(db);
  const authService = new AuthService(userRepo);
  const authController = new AuthController(authService);

  app.use('/api/auth', createAuthRoutes(authController));

  // Protected route guards (implemented in upcoming TDD cycles)
  app.use('/api/events', authenticate);
  app.use('/api/bookings', authenticate);

  app.use(errorHandler);

  return app;
}
