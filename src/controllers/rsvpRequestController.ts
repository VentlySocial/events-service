import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpRequestService } from '../services/rsvpRequestService';
import { eventService } from '../services/eventService';
import { notificationsService, VentlyNotificationActionType } from '../services/notificationsService';
import { RsvpRequestResponseNotification } from '../models/notificationQueueEntry';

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
    const event = await eventService.getEvent(eventId);

    if (!event) {
        res.status(404).json({ message: 'Event not found' });
        return;
    }

    const userId = req.params.userId;

    const { status } = req.body;
    try {
        await rsvpRequestService.respondToRsvpRequest(eventId, userId, status === 'accepted');
        notificationsService.sendNotification(userId, status === 'accepted'? `Your RSVP for ${event.name} has been accepted.` : `Your RSVP for ${event.name} has been rejected.`, status === 'accepted' ? VentlyNotificationActionType.RSVP_REQUEST_ACCEPTED : VentlyNotificationActionType.RSVP_REQUEST_REJECTED, event.uuid);

        res.status(200).json({ message: 'RSVP Request responded to successfully' });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};
