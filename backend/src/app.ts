import cors from 'cors';
import express, { Express } from 'express';
import { AuthController } from './controllers/authController';
import { EventController } from './controllers/eventController';
import { AppDatabase } from './db/database';
import { authenticate } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorMiddleware';
import { EventRepository } from './repositories/eventRepository';
import { UserRepository } from './repositories/userRepository';
import { createAuthRoutes } from './routes/authRoutes';
import { createEventRoutes } from './routes/eventRoutes';
import { AuthService } from './services/authService';
import { EventService } from './services/eventService';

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
  const eventRepo = new EventRepository(db);

  const authService = new AuthService(userRepo);
  const eventService = new EventService(eventRepo);

  const authController = new AuthController(authService);
  const eventController = new EventController(eventService);

  app.use('/api/auth', createAuthRoutes(authController));
  app.use('/api/events', createEventRoutes(eventController));

  // Protected booking route guard (implemented in next TDD cycle)
  app.use('/api/bookings', authenticate);

  app.use(errorHandler);

  return app;
}
