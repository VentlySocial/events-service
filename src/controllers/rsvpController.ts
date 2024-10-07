import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpService } from '../services/rsvpService';
import { rsvpRequestService } from '../services/rsvpRequestService';
import { eventService } from '../services/eventService';
import { RSVPStatus } from '../models/rsvp';
import { RSVPType } from '../models/event';

export const rsvp = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventUuid } = req.body;
    const userUuid = req.user!.uuid;
    try {

        const eventId = await eventService.getEventIdByUuid(eventUuid);
        if (!eventId) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await eventService.getEvent(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.rsvpType === RSVPType.OPEN) {
            rsvpService.rsvp(eventId, userUuid, RSVPStatus.GOING);
        } else if (event.rsvpType === RSVPType.REQUEST_TO_JOIN) {
            const newRsvpRequest = await rsvpRequestService.createRsvpRequest(eventId, userUuid);
            res.status(201).json(newRsvpRequest);
        }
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
