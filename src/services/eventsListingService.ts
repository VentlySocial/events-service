import { Op, QueryTypes } from 'sequelize';
import { Event, EventVisibility } from '../models/event';
import { EventCohost } from '../models/eventCohost';
import userService from './userService';
import sequelize from '../config/db';

export enum PastEventFilter {
    PAST = "past",
    FUTURE = "future",
    ALL = "all"
}

export enum MaxDateFilter {
    NONE = "none",
    TODAY = "today",
    TOMORROW = "tomorrow",
    WEEK = "week",
    MONTH = "month"
}

export class EventsListingService {

    async getPublicEvents(limit: number, offset: number, past: boolean, keyword?: string, categoryId?: number, cityId?: number, latitude?: number, longitude?: number, radius?: number, maxDate?: MaxDateFilter) {
        try {
            const events = await Event.findAll({
                where: {
                    visibility: EventVisibility.PUBLIC,
                    ...(past ? { end: { [Op.lte]: new Date() } } : { end: { [Op.gte]: new Date() } }),
                    ...(maxDate === MaxDateFilter.TODAY ? {
                        start: {
                            [Op.lte]: sequelize.fn('DATE_ADD', sequelize.fn('CURDATE'), sequelize.literal('INTERVAL 2 DAY'))
                        }
                    } : maxDate === MaxDateFilter.TOMORROW ? {
                        start: {
                            [Op.lte]: sequelize.fn('DATE_ADD', sequelize.fn('CURDATE'), sequelize.literal('INTERVAL 3 DAY'))
                        }
                    } : maxDate === MaxDateFilter.WEEK ? {
                        start: {
                            [Op.lte]: sequelize.fn('DATE_ADD', sequelize.fn('CURDATE'), sequelize.literal('INTERVAL 7 DAY')) 
                        }
                    } : maxDate === MaxDateFilter.MONTH ? {
                        start: {
                            [Op.lte]: sequelize.fn('DATE_ADD', sequelize.fn('CURDATE'), sequelize.literal('INTERVAL 1 MONTH'))
                        }
                    } : {}),
                    ...(keyword ? { name: { [Op.like]: `%${keyword}%` } } : {}),
                    ...(categoryId ? { categoryId: categoryId } : {}),
                    ...(cityId ? { cityId: cityId } : {}),
                    ...(latitude && longitude && radius ?
                        {
                            location: sequelize.where(
                                sequelize.fn('ST_Distance', sequelize.col('location'), sequelize.fn('ST_GeomFromText', `POINT(${latitude} ${longitude})`)),
                                { [Op.lt]: radius }
                            )
                        }
                        : {})
                },
                limit: limit,
                offset: offset,
                order: [['start', 'ASC']]
            });
            return events;
        } catch (error: any) {
            console.log(error);
            throw new Error(`Error fetching public events: ${error.message}`);
        }
    }

    async getEventsUserRSVPedTo(userId: string, limit: number, offset: number, past: boolean, keyword?: string, categoryId?: number, cityId?: number) {
        try {

            let query = "SELECT events.id FROM rsvps INNER JOIN events ON rsvps.eventId = events.id WHERE "

            query += `rsvps.userId = :userId AND `

            if (past) {
                query += `events.end <= CURDATE() AND `
            } else {
                query += `events.end >= CURDATE() AND `
            }

            if (keyword) {
                query += `events.name LIKE :keyword AND `
            }

            if (categoryId) {
                query += `events.categoryId = :categoryId AND `
            }

            if (cityId) {
                query += `events.cityId = :cityId`
            }

            if (query.endsWith(' AND ')) {
                query = query.slice(0, -5);
            }

            query += " ORDER BY start DESC LIMIT :limit OFFSET :offset"

            const events = await sequelize.query(query, {
                replacements: {
                    limit, offset, userId,
                    ... (keyword ? { keyword: keyword } : {}),
                    ... (categoryId ? { categoryId: categoryId } : {}),
                    ... (cityId ? { cityId: cityId } : {})
                },
                type: QueryTypes.SELECT,
                model: Event,
                mapToModel: true
            });
        
            const eventIds: number[] = []

            events.map((event) => {
                eventIds.push(event.id);
            });

            const result = await Event.findAll({
                where: {
                    id: eventIds
                }
            });

            return result;
        } catch (error: any) {
            console.log(error);
            throw new Error(`Error fetching RSVP'd events: ${error.message}`);
        }
    }



    async getEventsUserOrOrganizationIsCoHostOrOrganizerOf(limit: number, offset: number, past: PastEventFilter, publicOnly: boolean, userId?: string, organizationId?: string) {
        try {

            if (!userId && !organizationId) {
                throw new Error('Either userId or organizationId must be provided');
            }

            const eventIdsCohostUser = await EventCohost.findAll({
                attributes: ['eventId'],
                where: {
                    ...(userId ? { userId: userId } : {}),
                    ...(organizationId ? { organizationId: organizationId } : {})
                }
            });

            let eventIdsCohostOrganization: any[] = []
            let eventIdsCreatedByUser: any[] = []
            let eventIdsCreatedByOrganization: any[] = []
            if (userId) {
                const userOrganizationIds = await userService.getUserOrganizationIds(userId);
                

                if (userOrganizationIds.length > 0) {

                    eventIdsCohostOrganization = await EventCohost.findAll({
                        attributes: ['eventId'],
                        where: {
                            organizationId: userOrganizationIds
                        }
                    });
                }

                eventIdsCreatedByUser = await Event.findAll({
                    attributes: ['id'],
                    where: {
                        [Op.or]: [
                            { userId: userId },
                            { organizationId: userOrganizationIds }
                        ]

                    }
                });
            } else if (organizationId) {
                eventIdsCreatedByOrganization = await Event.findAll({
                    attributes: ['id'],
                    where: {
                        organizationId: organizationId
                    }
                });
            }

            const allEventIds = [
                ...eventIdsCohostUser.map(e => e.eventId),
                ...eventIdsCohostOrganization.map(e => e.eventId),
                ...eventIdsCreatedByUser.map(e => e.id),
                ...eventIdsCreatedByOrganization.map(e => e.id)
            ];

            const uniqueSortedEventIds = [...new Set(allEventIds)].sort((a, b) => a - b);

            const events = await Event.findAll({
                where: {
                    id: uniqueSortedEventIds,
                    ...(past === PastEventFilter.PAST ? { end: { [Op.lte]: new Date() } } : past === PastEventFilter.FUTURE ? { end: { [Op.gte]: new Date() } } : {}),
                    ...(publicOnly ? { visibility: 0 } : {})
                },
                limit: limit,
                offset: offset,
                order: [['start', 'DESC']]
            });


            return events;

        } catch (error: any) {
            console.log(error);
            throw new Error(`Error fetching events user is cohost or organizer of: ${error.message}`);
        }
    }

}


export const eventsListingService = new EventsListingService();
