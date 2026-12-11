import { Request, Response } from 'express';
import { ValidationError } from '../errors/AppError';
import { EventService } from '../services/eventService';

function parseIdParam(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('Invalid event ID');
  }
  return id;
}

export class EventController {
  constructor(private readonly eventService: EventService) {}

  public create = (req: Request, res: Response): void => {
    const created = this.eventService.createEvent(req.body ?? {});
    res.status(201).json(created);
  };

  public listUpcoming = (req: Request, res: Response): void => {
    const includePast = req.query.includePast === 'true';
    const events = this.eventService.listUpcomingEvents(includePast);
    res.status(200).json(events);
  };

  public search = (req: Request, res: Response): void => {
    const events = this.eventService.searchEvents(req.query as Record<string, unknown>);
    res.status(200).json(events);
  };

  public update = (req: Request, res: Response): void => {
    const id = parseIdParam(req.params.id);
    const updated = this.eventService.updateEvent(id, req.body ?? {});
    res.status(200).json(updated);
  };

  public remove = (req: Request, res: Response): void => {
    const id = parseIdParam(req.params.id);
    this.eventService.deleteEvent(id);
    res.status(200).json({ message: 'Event deleted successfully' });
  };
}
