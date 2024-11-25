import { LRUCache } from 'lru-cache';
import { EventCohost } from '../models/eventCohost'; // Adjust the path as necessary
import userService from './userService';
import { Event } from '../models/event';
import { Op } from 'sequelize';


export class EventCohostService {

    private cohostCache = new LRUCache<number, EventCohost[]>({
        max: 1000, // Adjust this value based on your need
    });
    private userCohostCache = new LRUCache<{eventId: number, userId: string}, boolean>({
        max: 10000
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
        const cachedResult = this.userCohostCache.get({eventId: eventId, userId: userId});
        if (cachedResult) {
            return cachedResult;
        }
        const event = await Event.findByPk(eventId);
        if (event?.userId! === userId) {
            return true;
        }

        const user = await userService.getUser(userId);
        if (user.roles?.includes(1)) {
            return true;
        }

        // Check if the user is a cohost
        const cohost = await EventCohost.findOne({
            where: { eventId, userId }
        });

        if (cohost) {
            this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            return true;
        }

        const userOrganizationIds = await userService.getUserOrganizationIds(userId);

        if (userOrganizationIds.includes(event?.organizationId!)) {
            this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            return true;
        }

        const organizationCohost = await EventCohost.findOne({
            where: { eventId, organizationId: userOrganizationIds }
        });

        if (organizationCohost) {
            this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            return true;
        }

        this.userCohostCache.set({eventId: eventId, userId: userId}, false);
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
            if (userId) {
                this.userCohostCache.delete({eventId: eventId, userId: userId});
            }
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

    async removeCohost(eventId: number, cohostId: string): Promise<void> {
        try {
            const cohost = await EventCohost.findOne({
                where: {
                    eventId,
                    [Op.or]: [
                        { userId: cohostId },
                        { organizationId: cohostId }
                    ]
                }
            });
            if (!cohost) {
                throw new Error('Cohost not found');
            }
            await cohost.destroy();
            await this.invalidateCohostCache(cohost.eventId);
            if (cohost.userId) {
                this.userCohostCache.delete({eventId: cohost.eventId, userId: cohost.userId});
            }
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

const eventCohostService = new EventCohostService();
export default eventCohostService;
