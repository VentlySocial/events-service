import { TicketTier } from '../models/ticketTiers';
import { Currency } from '../models/currency';
import { LRUCache } from 'lru-cache';
import { NewTicketTier } from '../models/newTicketTier';
import { rsvpService } from './rsvpService';
import { convertToUtcDateTime } from '../utils/cityTimeZoneConversion';

export class TicketTierService {

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });

    private ticketTierCache = new LRUCache<string, TicketTier[]>({
        max: 1000000
    });

    private remainingTicketsForTierCache = new LRUCache<number, number>({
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

    async createTicketTier(eventId: number, userId: string, priceData: NewTicketTier, cityId: number) {
        try {
            const ticket = {
                expires: priceData.expiresAt ? await convertToUtcDateTime(priceData.expiresAt, cityId) : undefined,
                ticketLimit: priceData.quantity,
                price: priceData.price,
                label: priceData.label,
                description: priceData.description,
                eventId: eventId,
                userId: userId,
                currencyId: 1
            }
            const newPrice = await TicketTier.create(ticket);
            this.ticketTierCache.delete(`event_${newPrice.eventId}`);
            return newPrice;
        } catch (error: any) {
            console.error(error);
            throw new Error(`Error creating price: ${error.message}`);
        }
    }

    async getTicketTiers(eventId: number) {
        try {
            const ticketTiers = this.ticketTierCache.get(`event_${eventId}`);
            if (ticketTiers) {
                return ticketTiers;
            }

            const tiers = await TicketTier.findAll({
                where: {
                 eventId: eventId
                }
            });
            this.ticketTierCache.set(`event_${eventId}`, tiers);
            return tiers;
        } catch (error: any) {
            throw new Error(`Error fetching price: ${error.message}`);
        }
    }

    async deleteTicketTier(ticketTierId: number) {
        try {
            const ticketTier = await TicketTier.findByPk(ticketTierId);
            if (!ticketTier) {
                throw new Error('Ticket tier not found');
            }
            ticketTier.destroy();
            this.remainingTicketsForTierCache.delete(ticketTierId);
            this.ticketTierCache.delete(`event_${ticketTier.eventId}`);
        } catch (error: any) {
            throw new Error(`Error deleting price: ${error.message}`);
        }
    }

    async getRemainingTicketsForTier(ticketTierId: number) {
        try {
            const cachedRemainingTickets = this.remainingTicketsForTierCache.get(ticketTierId);
            if (cachedRemainingTickets) {
                return cachedRemainingTickets;
            }

            const ticketTier = await TicketTier.findByPk(ticketTierId);

            if (!ticketTier) {
                throw new Error('Ticket tier not found');
            }

            if (!ticketTier.ticketLimit) {
                return -1;
            }

            const rsvpCount = await rsvpService.getRsvpCountForTier(ticketTierId);
            const remainingTickets = ticketTier.ticketLimit - rsvpCount;
            this.remainingTicketsForTierCache.set(ticketTierId, remainingTickets);
            return remainingTickets;
        } catch (error: any) {
            throw new Error(`Error fetching remaining tickets for tier: ${error.message}`);
        }
    }

    async updateTicketTier(ticketTierId: number, ticketTierData: NewTicketTier, cityId: number) {
        try {
            const ticketTier = await TicketTier.findByPk(ticketTierId);
            if (!ticketTier) {
                throw new Error('Ticket tier not found');
            }

            
            ticketTier.expires = ticketTierData.expiresAt ? await convertToUtcDateTime(ticketTierData.expiresAt, cityId) : undefined;
            ticketTier.ticketLimit = ticketTierData.quantity;
            ticketTier.price = ticketTierData.price;
            ticketTier.label = ticketTierData.label;
            ticketTier.description = ticketTierData.description;

            await ticketTier.save();
            this.remainingTicketsForTierCache.delete(ticketTierId);
            this.ticketTierCache.delete(`event_${ticketTier.eventId}`);
            return ticketTier;
        } catch (error: any) {
            throw new Error(`Error updating ticket tier: ${error.message}`);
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

    async invalidateRemainingTicketsForTierCache(ticketTierId: number) {
        this.remainingTicketsForTierCache.delete(ticketTierId);
    }
}

export const ticketTierService = new TicketTierService();