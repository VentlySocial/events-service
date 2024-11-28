import { Event, EventVisibility, getShortUrl } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { Op } from 'sequelize'; // Add this import
import { LRUCache } from 'lru-cache';
import NewEvent from '../models/newEvent';
import { EventCohost } from '../models/eventCohost';
import { v4 as uuidv4 } from 'uuid';
import userService from './userService';
import { citiesService } from './citiesService';
import { convertToUtcDateTime } from '../utils/cityTimeZoneConversion';

export class EventService {

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });

    private eventCache: LRUCache<number, Event>;

    constructor() {
        this.eventCache = new LRUCache<number, Event>({
            max: 1000,  // Cache up to 1000 events
            ttl: 1000 * 60 * 5  // Cache for 5 minutes
        });
    }

    async getEventIdByUuid(uuid: string): Promise<number> {
        let eventId = this.uuidCache.get(uuid);
        if (eventId) {
            return eventId;
        }

        try {
            const event = await Event.findOne({
                where: { uuid }
            });

            if (!event) {
                throw new Error('Event not found');
            }

            eventId = event.id;
            this.uuidCache.set(uuid, eventId);
            return eventId;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getEvent(id: number) {
        try {
            const event = await Event.findByPk(id);
            return event;
        } catch (error: any) {
            console.log(error);
            throw new Error(error.message);
        }
    }

    async createEvent(eventData: NewEvent, userId: string) : Promise<Event> {
        try {

            const city = await citiesService.getCityByUuid(eventData.cityId);
            if (!city) {
                throw new Error('City not found');
            }

            const newEvent = await Event.create({
                categoryId: eventData.categoryId,
                cityId: city.id,
                visibility: eventData.visibility,
                language: eventData.language,
                location: eventData.location,
                location_label: eventData.location_label,
                name: eventData.name,
                description: eventData.description,
                start: await convertToUtcDateTime(eventData.start, city.id),
                end: eventData.end ? await convertToUtcDateTime(eventData.end, city.id) : undefined,
                rsvpType: eventData.rsvpType,
                photoId: eventData.photoId,
                photoBlurhash: eventData.photoBlurhash,
                uuid: uuidv4().toString(),
                shortUrl: uuidv4().toString(),
                userId: userId,
                eventInvitationTypeId: 0,
                organizationId: eventData.organizationId,
            });

            const shortUrl = await getShortUrl(newEvent.id);
            newEvent.shortUrl = shortUrl;
            await newEvent.save();
            
            if(eventData.organizationId) {
                if(await userService.isOwnerOfOrganization(userId, eventData.organizationId)) {
                    await EventCohost.create({
                        eventId: newEvent.id,
                        organizationId: eventData.organizationId,
                    })
                } else {
                    throw new Error('Not organization owner!')
                }

            }

            await EventCohost.create({
                eventId: newEvent.id,
                userId: userId,
            })

            for (const ticketTier of eventData.ticketTiers) {
                await TicketTier.create({
                    eventId: newEvent.id,
                    userId: userId,
                    name: ticketTier.name,
                    description: ticketTier.description,
                    price: ticketTier.price,
                    label: ticketTier.label,
                    currencyId: ticketTier.currencyId,
                    ticketLimit: ticketTier.quantity,
                    expires: ticketTier.expiresAt ? await convertToUtcDateTime(ticketTier.expiresAt, city.id) : undefined
                });
            }

            return newEvent;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async updateEvent(id: number, eventData: NewEvent) {
        try {
            const event = await Event.findByPk(id);
            if (!event) {
                throw new Error('Event not found');
            }
            console.log(eventData);
            await event.update({categoryId: eventData.categoryId,
                visibility: eventData.visibility,
                language: eventData.language,
                location: eventData.location,
                location_label: eventData.location_label,
                name: eventData.name,
                description: eventData.description,
                start: eventData.start ? await convertToUtcDateTime(eventData.start, event.cityId) : undefined,
                end: eventData.end ? await convertToUtcDateTime(eventData.end, event.cityId) : undefined,
                rsvpType: eventData.rsvpType,
                photoId: eventData.photoId,
                photoBlurhash: eventData.photoBlurhash});
            return event;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async deleteEvent(id: number) {
        try {
            const event = await Event.findByPk(id);
            if (!event) {
                throw new Error('Event not found');
            }
            await event.destroy();
            return { message: 'Event deleted' };
        } catch (error: any) {
            throw new Error(error.message);
        }
    }
}

export const eventService = new EventService();