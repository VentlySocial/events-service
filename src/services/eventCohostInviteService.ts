import { EventCohostInvite } from '../models/eventCohostInvite'; // Adjust the path as necessary
import { notificationsService, VentlyNotificationActionType } from './notificationsService';
import { eventService } from './eventService';
import eventCohostService from './eventCohostService';
export class EventCohostInviteService {

    async createInvite(eventId: number, userId: string): Promise<EventCohostInvite> {
        try {

            const existingInvite = await EventCohostInvite.findOne({
                where: { eventId, userId }
            });
            if (existingInvite) {
                return existingInvite;
            }

            const invite = await EventCohostInvite.create({
                eventId,
                userId
            });

            const event = await eventService.getEvent(eventId);
            if (!event) {
                throw new Error('Event not found');
            }

            notificationsService.sendNotification(userId, 'You have been invited to cohost an event', VentlyNotificationActionType.EVENT_COHOST_INVITE, event.uuid);
            return invite;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getInvitesByEvent(eventId: number): Promise<EventCohostInvite[]> {
        try {
            const invites = await EventCohostInvite.findAll({
                where: { eventId }
            });
            return invites;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getInvitesByUser(userId: string): Promise<EventCohostInvite[]> {
        try {
            const invites = await EventCohostInvite.findAll({
                where: { userId }
            });
            return invites;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async removeInvite(inviteId: number): Promise<void> {
        try {
            const invite = await EventCohostInvite.findByPk(inviteId);
            if (!invite) {
                throw new Error('Invite not found');
            }
            await invite.destroy();
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async respondToInvite(eventUuid: string, userUuid: string, accepted: boolean): Promise<void> {   
        try {
            const eventId = await eventService.getEventIdByUuid(eventUuid);
            if (!eventId) {
                throw new Error('Event not found');
            }

            const invite = await EventCohostInvite.findOne({
                where: { eventId, userId: userUuid }
            });
            if (!invite) {
                throw new Error('Invite not found');
            }

            if (accepted) {
                await eventCohostService.addCohost(eventId, userUuid);
            }

            invite.destroy();
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

const eventCohostInviteService = new EventCohostInviteService();
export default eventCohostInviteService;
