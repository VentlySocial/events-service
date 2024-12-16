import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventService } from '../services/eventService';
import { invitationService } from '../services/invitationService';
import invitation, { transformToSimpleInvitation } from '../models/invitation';
import { notificationsService, VentlyNotificationActionType } from '../services/notificationsService';
import config from '../config/config';
import userService from '../services/userService';

export const createInvitation = async (req: AuthenticatedRequest, res: Response) => {
    try {

        const { uuid } = req.params;
        const { phoneNumber, firstName, lastName, email, userId } = req.body;

        const eventId = await eventService.getEventIdByUuid(uuid);
        const evt = await eventService.getEvent(eventId);
        if (evt) {

            if (userId) {
                const invitation = await invitationService.createInvitationByUserId(eventId, req.user!.uuid, userId);

                await notificationsService.sendNotification(userId, `${req.user!.firstName} has invited you to ${evt.name}`, VentlyNotificationActionType.INVITATION, evt.uuid);
                
                const user = await userService.getUser(userId);
                if (user) {
                    await notificationsService.createSMSMessage(userId, `Hey ${user.firstName}! ${req.user!.firstName} invited you to ${evt.name}, on Vently 🎉🥳 \n\n RSVP here: https://${config.webdomain}/e/${evt.shortUrl}`);
                }
            } else {
                const invitation = await invitationService.createInvitationByEmailAndPhoneNumber(eventId, req.user!.uuid, phoneNumber, firstName, lastName, email);
            }
        }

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

