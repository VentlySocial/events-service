import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventService } from '../services/eventService';
import { invitationService } from '../services/invitationService';

export const createInvitation = async (req: AuthenticatedRequest, res: Response) => {
    try {

        const { uuid } = req.params;
        const { phoneNumber, firstName, lastName, email } = req.body;

        const eventId = await eventService.getEventIdByUuid(uuid);

        const invitation = await invitationService.createInvitation(eventId, req.user!.uuid, phoneNumber, firstName, lastName, email);

        res.status(201).json(invitation);
    } catch (error) {
        console.error('Error creating invitation:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

