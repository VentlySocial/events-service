import { Express, Response, NextFunction } from 'express';
import { eventService } from '../services/eventService';
import { AuthenticatedRequest } from '../middlewares/auth';

export const createEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const newEvent = await eventService.createEvent(req.body);
        res.status(201).json(newEvent);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const updateEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const event = await eventService.updateEvent((await eventService.getEventIdByUuid(uuid))!, req.body);
        res.status(200).json(event);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

