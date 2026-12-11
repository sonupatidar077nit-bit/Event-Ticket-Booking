import { Router } from 'express';
import { EventController } from '../controllers/eventController';
import { authenticate, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorMiddleware';

export function createEventRoutes(controller: EventController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', asyncHandler(controller.listUpcoming));
  router.get('/search', asyncHandler(controller.search));
  router.post('/', requireRole('admin'), asyncHandler(controller.create));
  router.put('/:id', requireRole('admin'), asyncHandler(controller.update));
  router.delete('/:id', requireRole('admin'), asyncHandler(controller.remove));

  return router;
}
