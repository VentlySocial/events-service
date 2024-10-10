import { LRUCache } from 'lru-cache';
import { EventCohost } from '../models/eventCohost'; // Adjust the path as necessary
import userService from './userService';
import { Event } from '../models/event';


export class EventCohostService {

    private cohostCache = new LRUCache<number, EventCohost[]>({
        max: 1000, // Adjust this value based on your needs
        ttl: 1000 * 60 * 5 // 5 minutes TTL
    });

    async getCohostsFromCache(eventId: number): Promise<EventCohost[] | undefined> {
        return this.cohostCache.get(eventId);
    }

    async setCohostsInCache(eventId: number, cohosts: EventCohost[]): Promise<void> {
        this.cohostCache.set(eventId, cohosts);
    }

    async invalidateCohostCache(eventId: number): Promise<void> {
        this.cohostCache.delete(eventId);
    }

    async isUserCohost(eventId: number, userId: string): Promise<boolean> {
        const event = await Event.findByPk(eventId);
        if (event?.userId! === userId) {
            return true;
        }

        // Check if the user is a cohost
        const cohost = await EventCohost.findOne({
            where: { eventId, userId }
        });

        if (cohost) {
            return true;
        }

        const userOrganizationIds = await userService.getUserOrganizationIds(userId);

        if (userOrganizationIds.includes(event?.organizationId!)) {
            return true;
        }

        const organizationCohost = await EventCohost.findOne({
            where: { eventId, organizationId: userOrganizationIds }
        });

        if (organizationCohost) {
            return true;
        }

        return false;
    }

    async addCohost(eventId: number, userId?: string, organizationId?: string): Promise<EventCohost> {
        try {
            const cohost = await EventCohost.create({
                eventId,
                userId,
                organizationId
            });
            await this.invalidateCohostCache(eventId);
            return cohost;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getCohostsByEvent(eventId: number): Promise<EventCohost[]> {
        try {
            const cachedCohosts = await this.getCohostsFromCache(eventId);
            if (cachedCohosts) {
                return cachedCohosts;
            }
            const cohosts = await EventCohost.findAll({
                where: { eventId }
            });
            await this.setCohostsInCache(eventId, cohosts);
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
            await this.invalidateCohostCache(cohost.eventId);
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

const eventCohostService = new EventCohostService();
export default eventCohostService;
