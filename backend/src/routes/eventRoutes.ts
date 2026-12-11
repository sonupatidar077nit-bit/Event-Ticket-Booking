import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { EventController } from '../controllers/eventController';
import { authenticate, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorMiddleware';

export function createEventRoutes(
  eventController: EventController,
  bookingController: BookingController
): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', asyncHandler(eventController.listUpcoming));
  router.get('/search', asyncHandler(eventController.search));
  router.post('/', requireRole('admin'), asyncHandler(eventController.create));
  router.put('/:id', requireRole('admin'), asyncHandler(eventController.update));
  router.delete('/:id', requireRole('admin'), asyncHandler(eventController.remove));

  router.post('/:id/book', asyncHandler(bookingController.book));
  router.post('/:id/add-seats', requireRole('admin'), asyncHandler(bookingController.addSeats));

  return router;
}
