import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { contactsService } from '../services/contactsService';
import { eventService } from '../services/eventService';

export const getContacts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const uuid = req.params.uuid;
        const eventId = await eventService.getEventIdByUuid(uuid);
        const contacts = await contactsService.getContacts(eventId);
        res.status(200).json(contacts);
    } catch (error: any) {
        console.log("failed to get contact lists: " + error);
        res.status(500).json({ message: 'Internal server error' });
    }
};