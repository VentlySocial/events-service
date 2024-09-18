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

export const createTicketTier = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const newPrice = await eventService.createTicketTier(req.body);
        res.status(201).json(newPrice);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getTicketTiers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const prices = await eventService.getTicketTiers((await eventService.getEventIdByUuid(uuid))!);
        res.status(200).json(prices);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteTicketTier = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
        const result = await eventService.deleteTicketTier(parseInt(id));
        res.status(200).json({ message: 'Price deleted successfully', result });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};