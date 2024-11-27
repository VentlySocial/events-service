import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { ticketTierService } from '../services/ticketTierService';
import { eventService } from '../services/eventService';

export const createTicketTier = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const uuid = req.params.uuid;

    const eventId = await eventService.getEventIdByUuid(uuid);
    const event = await eventService.getEvent(eventId);
    try {
        const newPrice = await ticketTierService.createTicketTier(eventId, req.user!.uuid, req.body as any, event ? event.cityId : -1);
        res.status(201).json(newPrice);
    } catch (error: any) { 
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getTicketTiers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const prices = await ticketTierService.getTicketTiers((await eventService.getEventIdByUuid(uuid))!);
        res.status(200).json(prices);
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const deleteTicketTier = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const uuid = req.params.ticketTierUuid;
    const id = await ticketTierService.getTicketTierIdByUuid(uuid);
    try {
        const result = await ticketTierService.deleteTicketTier(id);
        res.status(200).json({ message: 'Price deleted successfully', result });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const updateTicketTier = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const ticketTierUuid = req.params.ticketTierUuid;
    const uuid = req.params.uuid;
    const eventId = await eventService.getEventIdByUuid(uuid);

    const event = await eventService.getEvent(eventId);

    const ticketTierId = await ticketTierService.getTicketTierIdByUuid(ticketTierUuid);

    const updatedTicketTier = req.body;
    updatedTicketTier.eventId = eventId;
    updatedTicketTier.id = ticketTierId;
    try {
        const result = await ticketTierService.updateTicketTier(ticketTierId, updatedTicketTier, event ? event.cityId : -1);
        res.status(200).json({ message: 'Price updated successfully', result });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};