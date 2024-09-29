import { Express, Response, NextFunction } from 'express';
import { eventService } from '../services/eventService';
import { AuthenticatedRequest } from '../middlewares/auth';
import { Event, translateEvent } from '../models/event';

export const createEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const newEvent = await eventService.createEvent(req.body);
        res.status(201).json(translateEvent(newEvent, req.user?.uuid));
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const updateEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const event = await eventService.updateEvent((await eventService.getEventIdByUuid(uuid))!, req.body);
        res.status(200).json(translateEvent(event, req.user?.uuid));
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        await eventService.deleteEvent((await eventService.getEventIdByUuid(uuid))!);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};