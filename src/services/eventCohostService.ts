import { EventCohost } from '../models/eventCohost'; // Adjust the path as necessary

export class EventCohostService {

    async addCohost(eventId: number, userId?: string, organizationId?: string): Promise<EventCohost> {
        try {
            const cohost = await EventCohost.create({
                eventId,
                userId,
                organizationId
            });
            return cohost;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getCohostsByEvent(eventId: number): Promise<EventCohost[]> {
        try {
            const cohosts = await EventCohost.findAll({
                where: { eventId }
            });
            return cohosts;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async removeCohost(cohostId: number): Promise<void> {
        try {
            const cohost = await EventCohost.findByPk(cohostId);
            if (!cohost) {
                throw new Error('Cohost not found');
            }
            await cohost.destroy();
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}
