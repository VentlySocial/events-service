import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpService } from '../services/rsvpService';
import { rsvpRequestService } from '../services/rsvpRequestService';

export const rsvp = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId, userId } = req.body;
    try {
        const newRsvpRequest = await rsvpRequestService.createRsvpRequest(eventId, userId);
        res.status(201).json(newRsvpRequest);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getRsvpsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId } = req.params;
    try {
        const rsvps = await rsvpService.getRsvps(eventId);
        res.status(200).json(rsvps);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};  
