import { Event } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { Op } from 'sequelize'; // Add this import
import { LRUCache } from 'lru-cache';

class EventService {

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

    
    async getMyEvents(userId: number) {
        try {
            const events = await Event.findAll({
                where: {
                    user_id: userId
                }
            });
            return events;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getEvent(id: string) {
        try {
            const event = await Event.findByPk(id);
            return event;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getUpcomingEvents() {
        try {
            const events = await Event.findAll({
                where: { start: { [Op.gte]: new Date() } },
                order: [['start', 'ASC']],
                limit: 10
            });
            return events;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async createEvent(eventData: any) {
        try {
            const newEvent = await Event.create(eventData);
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

    async rsvpEvent(eventId: number, userId: number) {
        try {
            const event = await Event.findByPk(eventId);
            if (!event) {
                throw new Error('Event not found');
            }
            const rsvp = await RSVP.create({ event_id: eventId, user_id: userId });
            return { message: 'RSVP successful', rsvp };
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async createTicketTier(priceData: any) {
        try {
            const newPrice = await TicketTier.create(priceData);
            return newPrice;
        } catch (error: any) {
            throw new Error(`Error creating price: ${error.message}`);
        }
    }

    async getTicketTiers(eventId: number) {
        try {
            const price = await TicketTier.findAll({
                where: {
                 event_id: eventId
                }
            });
            return price;
        } catch (error: any) {
            throw new Error(`Error fetching price: ${error.message}`);
        }
    }

    async deleteTicketTier(ticketTierId: number) {
        try {
            const result = await TicketTier.destroy({
                where: {
                    id: ticketTierId
                }
            });
            return result;
        } catch (error: any) {
            throw new Error(`Error deleting price: ${error.message}`);
        }
    }

    async getCurrencies() {
        try {
            const currencies = await Currency.findAll({});
            return currencies;
        } catch (error: any) {
            throw new Error(`Error fetching currency: ${error.message}`);
        }
    }
}

const eventService = new EventService();
export { eventService };