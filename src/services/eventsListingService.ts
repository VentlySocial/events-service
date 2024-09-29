import { Op } from 'sequelize';
import { Event, EventVisibility } from '../models/event';
import { EventCohost } from '../models/eventCohost';
import { RSVP } from '../models/rsvp';
import userService from './userService';

export class EventsListingService {

    async getPublicEvents(limit: number, offset: number, past: boolean, keyword: string, categoryId: number, cityId: number) {
        try {
            const events = await Event.findAll({
                where: {
                    visibility: EventVisibility.PUBLIC,
                    ...(past ? { event_end_date: { [Op.lte]: new Date() } } : { event_end_date: { [Op.gte]: new Date() } }),
                    ...(keyword ? { title: { [Op.like]: `%${keyword}%` } } : {}),
                    ...(categoryId ? { category_id: categoryId } : {}),
                    ...(cityId ? { city_id: cityId } : {})
                },
                limit: limit,
                offset: offset,
                order: [['event_start_date', 'DESC']]
            });
            return events;
        } catch (error: any) {
            throw new Error(`Error fetching public events: ${error.message}`);
        }
    }

    async getEventsUserRSVPedTo(userId: string, limit: number, offset: number, past: boolean, keyword: string, categoryId: number, cityId: number) {
        try {
            const events = await Event.findAll({
                include: [{
                    model: RSVP,
                    where: { 
                        user_id: userId, 
                        ...(past ? { event_end_date: { [Op.lte]: new Date() } } : { event_end_date: { [Op.gte]: new Date() } }),
                        ...(keyword ? { title: { [Op.like]: `%${keyword}%` } } : {}),
                        ...(categoryId ? { category_id: categoryId } : {}),
                        ...(cityId ? { city_id: cityId } : {})
                    }
                }],
                limit: limit,
                offset: offset,
                order: [['event_start_date', 'DESC']]
            });
            return events;
        } catch (error: any) {
            throw new Error(`Error fetching RSVP'd events: ${error.message}`);
        }
    }

    async getEventsUserIsCoHostOrOrganizerOf(userId: string, limit: number, offset: number, past: boolean) {
        try {

            const eventIdsCohostUser = await EventCohost.findAll({
                attributes: ['eventId'],
                where: {
                    user_id: userId
                }
            });

            const userOrganizationIds = await userService.getUserOrganizationIds(userId);

            let eventIdsCohostOrganization: any[] = []

            if (userOrganizationIds.length > 0) {

                eventIdsCohostOrganization = await EventCohost.findAll({
                    attributes: ['eventId'],
                    where: {
                        organization_id: userService.getUserOrganizationIds(userId)
                    }
                });
            }

            const eventIdsCreatedByUser = await Event.findAll({
                attributes: ['id'],
                where: {
                    [Op.or]: [
                        { user_id: userId },
                        { organization_id: userOrganizationIds }
                    ]

                }
            });

            const allEventIds = [
                ...eventIdsCohostUser.map(e => e.eventId),
                ...eventIdsCohostOrganization.map(e => e.eventId),
                ...eventIdsCreatedByUser.map(e => e.id)
            ];

            const uniqueSortedEventIds = [...new Set(allEventIds)].sort((a, b) => a - b);

            const events = await Event.findAll({
                where: {
                    id: uniqueSortedEventIds,
                    ...(past ? { event_end_date: { [Op.lte]: new Date() } } : { event_end_date: { [Op.gte]: new Date() } }) 
                },
                limit: limit,
                offset: offset,
                order: [['event_start_date', 'DESC']]
            });


            return events;

        } catch (error: any) {
            throw new Error(`Error fetching events user is cohost or organizer of: ${error.message}`);
        }
    }

}


export const eventsListingService = new EventsListingService();
