import { Event } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { Op } from 'sequelize'; // Add this import
import { LRUCache } from 'lru-cache';

export class TicketTierService {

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

export const ticketTierService = new TicketTierService();