import { Event, EventVisibility, getShortUrl } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { Op, UUIDV4 } from 'sequelize'; // Add this import
import { LRUCache } from 'lru-cache';
import NewEvent from '../models/newEvent';
import { EventCohost } from '../models/eventCohost';

export class EventService {

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });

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
            throw new Error(error.message);
        }
    }

    async createEvent(eventData: NewEvent, userId: string) {
        try {
            const newEvent = await Event.create({
                categoryId: eventData.categoryId,
                cityId: eventData.cityId,
                visibility: eventData.visibility,
                language: eventData.language,
                latitude: eventData.latitude,
                longitude: eventData.longitude,
                location_label: eventData.location_label,
                name: eventData.name,
                description: eventData.description,
                start: eventData.start,
                end: eventData.end,
                rsvpType: eventData.rsvpType,
                photoId: eventData.photoId,
                photoBlurhash: eventData.photoBlurhash,
                uuid: UUIDV4().toString({ length: 10 }),
                shortUrl: UUIDV4().toString({ length: 10 }),
                userId: userId,
                eventInvitationTypeId: 0,
                organizationId: eventData.organizationId,
            });
            const shortUrl = await getShortUrl(newEvent.id);
            newEvent.shortUrl = shortUrl;
            await newEvent.save();

            for (const ticketTier of eventData.ticketTiers) {
                await TicketTier.create({
                    eventId: newEvent.id,
                    name: ticketTier.name,
                    description: ticketTier.description,
                    price: ticketTier.price,
                    currencyId: ticketTier.currencyId,
                    quantity: ticketTier.quantity,
                    expiresAt: ticketTier.expiresAt
                });
            }

            return newEvent;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async updateEvent(id: number, eventData: any) {
        try {
            const event = await Event.findByPk(id);
            if (!event) {
                throw new Error('Event not found');
            }
            await event.update(eventData);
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