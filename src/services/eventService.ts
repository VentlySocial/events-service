import { Event, getShortUrl } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { Op } from 'sequelize'; // Add this import
import { LRUCache } from 'lru-cache';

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

    async createEvent(eventData: any) {
        try {
            const newEvent = await Event.create(eventData);
            const shortUrl = await getShortUrl(newEvent.id);
            newEvent.shortUrl = shortUrl;
            await newEvent.save();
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