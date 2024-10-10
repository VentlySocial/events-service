import { EventCohostInvite } from '../models/eventCohostInvite'; // Adjust the path as necessary

export class EventCohostInviteService {

    async createInvite(eventId: number, userId: string): Promise<EventCohostInvite> {
        try {
            const invite = await EventCohostInvite.create({
                eventId,
                userId
            });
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

    async respondToInvite(inviteId: number, status: string): Promise<void> {        
        try {
            const invite = await EventCohostInvite.findByPk(inviteId);
            if (!invite) {
                throw new Error('Invite not found');
            }
            await invite.update({ status });
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

const eventCohostInviteService = new EventCohostInviteService();
export default eventCohostInviteService;
