import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpRequestService } from '../services/rsvpRequestService';
import { eventService } from '../services/eventService';

export const getRsvpRequestsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const eventUuid = req.params.uuid;
    const eventId = await eventService.getEventIdByUuid(eventUuid);
    try {
        const rsvpRequests = await rsvpRequestService.getRsvpRequestsByEvent(eventId);
        res.status(200).json(rsvpRequests.map(rsvpRequest => ({
            userId: rsvpRequest.userId
        })));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};


export const respondToRsvpRequest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    
    const eventUuid = req.params.uuid;
    const eventId = await eventService.getEventIdByUuid(eventUuid);
    const userId = req.params.userId;

    const { status } = req.body;
    try {
        await rsvpRequestService.respondToRsvpRequest(eventId, userId, status === 'accepted');
        res.status(200).json({ message: 'RSVP Request responded to successfully' });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};
