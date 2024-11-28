import { LRUCache } from 'lru-cache';
import { EventCohost } from '../models/eventCohost'; // Adjust the path as necessary
import userService from './userService';
import { Event } from '../models/event';
import { Op } from 'sequelize';


export class EventCohostService {

    private cohostCache: { [key: number]: EventCohost[] } = {};

    private userCohostCache = new LRUCache<{eventId: number, userId: string}, boolean>({
        max: 10000
    });

    getCohostsFromCache(eventId: number): EventCohost[] | undefined {
        return this.cohostCache[eventId];
    }

    setCohostsInCache(eventId: number, cohosts: EventCohost[]) {
        this.cohostCache[eventId] = cohosts;
    }

    invalidateCohostCache(eventId: number) {
        delete this.cohostCache[eventId];
    }

    async isUserCohost(eventId: number, userId: string, checkAdmin: boolean = true): Promise<boolean> {
        
        if (!checkAdmin) {
            const cachedResult = this.userCohostCache.get({eventId: eventId, userId: userId});
            if (cachedResult) {
                return cachedResult;
            }       
        }

        const event = await Event.findByPk(eventId);
        if (event?.userId! === userId) {
            return true;
        }

        if (checkAdmin) {
            const user = await userService.getUser(userId);
            if (user.roles?.includes(1)) {
                return true;
            }
        }

        // Check if the user is a cohost
        const cohost = await EventCohost.findOne({
            where: { eventId, userId }
        });

        if (cohost) {
            if (!checkAdmin) {
                this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            }
            return true;
        }

        const userOrganizationIds = await userService.getUserOrganizationIds(userId);

        if (userOrganizationIds.includes(event?.organizationId!)) {
            if (!checkAdmin) {
                this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            }
            return true;
        }

        const organizationCohost = await EventCohost.findOne({
            where: { eventId, organizationId: userOrganizationIds }
        });


        if (organizationCohost) {
            if (!checkAdmin) {
                this.userCohostCache.set({eventId: eventId, userId: userId}, true);
            }
            return true;
        }

        if (!checkAdmin) {
            this.userCohostCache.set({eventId: eventId, userId: userId}, false);
        }
        return false;
    }

    async addCohost(eventId: number, userId?: string, organizationId?: string): Promise<EventCohost> {
        try {

            const existingCohost = await EventCohost.findOne({
                where: { eventId, userId, organizationId }
            });
            if (existingCohost) {
                return existingCohost;
            }

            const cohost = await EventCohost.create({
                eventId,
                userId,
                organizationId
            });
            this.invalidateCohostCache(eventId);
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
            const cohosts = await EventCohost.findAll({
                where: { eventId }
            });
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

            this.invalidateCohostCache(eventId);
            
            if (cohost.userId) {
                this.userCohostCache.delete({eventId: eventId, userId: cohost.userId});
            }

        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

const eventCohostService = new EventCohostService();
export default eventCohostService;
