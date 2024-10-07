import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpRequestService } from '../services/rsvpRequestService';
import { eventService } from '../services/eventService';

export const getRsvpRequestsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    const eventId = await eventService.getEventIdByUuid(uuid);
    try {
        const rsvpRequests = await rsvpRequestService.getRsvpRequestsByEvent(eventId)
        res.status(200).json(rsvpRequests);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const removeRsvpRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId, userId } = req.body;
    try {
        await rsvpRequestService.removeRsvpRequest(eventId, userId);
        res.status(200).json({ message: 'RSVP Request removed successfully' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const respondToRsvpRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId, userId, status } = req.body;
    try {
        await rsvpRequestService.respondToRsvpRequest(eventId, userId, status === 'accepted');
        res.status(200).json({ message: 'RSVP Request responded to successfully' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
