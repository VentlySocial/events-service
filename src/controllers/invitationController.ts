import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventService } from '../services/eventService';
import { invitationService } from '../services/invitationService';
import { transformToSimpleInvitation } from '../models/invitation';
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

export const getInvitations = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;
        const eventId = await eventService.getEventIdByUuid(uuid);
        const invitations = await invitationService.getInvitations(eventId);
        res.status(200).json(await Promise.all(invitations.map(async (invitation) => await transformToSimpleInvitation(invitation))));
    } catch (error) {
        console.error('Error getting invitations:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

