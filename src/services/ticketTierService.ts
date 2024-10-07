import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { LRUCache } from 'lru-cache';

export class TicketTierService {

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });


    async getTicketTierIdByUuid(uuid: string): Promise<number> {
        let ticketTierId = this.uuidCache.get(uuid);
        if (ticketTierId) {
            return ticketTierId;
        }

        try {
            const event = await TicketTier.findOne({
                where: { uuid }
            });

            if (!event) {
                throw new Error('Ticket tier not found');
            }

            ticketTierId = event.id;
            this.uuidCache.set(uuid, ticketTierId);
            return ticketTierId;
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
                 eventId: eventId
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