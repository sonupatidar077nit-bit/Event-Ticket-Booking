import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorMiddleware';

export function createBookingRoutes(controller: BookingController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/me', asyncHandler(controller.getMyBookings));
  router.post('/:id/cancel', asyncHandler(controller.cancel));

  return router;
}
