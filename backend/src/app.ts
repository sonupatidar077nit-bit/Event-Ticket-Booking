import cors from 'cors';
import express, { Express } from 'express';
import { AuthController } from './controllers/authController';
import { BookingController } from './controllers/bookingController';
import { EventController } from './controllers/eventController';
import { AppDatabase } from './db/database';
import { errorHandler } from './middleware/errorMiddleware';
import { BookingRepository } from './repositories/bookingRepository';
import { EventRepository } from './repositories/eventRepository';
import { UserRepository } from './repositories/userRepository';
import { createAuthRoutes } from './routes/authRoutes';
import { createBookingRoutes } from './routes/bookingRoutes';
import { createEventRoutes } from './routes/eventRoutes';
import { AuthService } from './services/authService';
import { BookingService } from './services/bookingService';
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
  const bookingRepo = new BookingRepository(db);

  const authService = new AuthService(userRepo);
  const eventService = new EventService(eventRepo);
  const bookingService = new BookingService(db, eventRepo, bookingRepo);

  const authController = new AuthController(authService);
  const eventController = new EventController(eventService);
  const bookingController = new BookingController(bookingService);

  app.use('/api/auth', createAuthRoutes(authController));
  app.use('/api/events', createEventRoutes(eventController, bookingController));
  app.use('/api/bookings', createBookingRoutes(bookingController));

  app.use(errorHandler);

  return app;
}
