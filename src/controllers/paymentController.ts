import config from "../config/config";
import { AuthenticatedRequest } from "../middlewares/auth";
import TicketTier from "../models/ticketTiers";
import { ticketTierService } from "../services/ticketTierService";
import Stripe from 'stripe'
import { Response } from "express";
import Event from "../models/event";
import { getStripeAccountByOrganizationId, getStripeAccountByUserId } from "../services/stripeAccountServices";
import { paymentsService } from "../services/paymentService";
import { eventService } from "../services/eventService";
import userService from "../services/userService";

const stripe = new Stripe(config.stripeApiKey, { apiVersion: '2024-09-30.acacia', typescript: true });

export async function createIntent(req: AuthenticatedRequest, res: Response) {
    try {
        const { eventUuid, ticketTierUuid } = req.body;

        const userId = req.user?.uuid;
        
        const eventId = await eventService.getEventIdByUuid(eventUuid)
        const ticketTierId = await ticketTierService.getTicketTierIdByUuid(ticketTierUuid)

        const ticketTier = await TicketTier.findByPk(ticketTierId);
        
        if (!ticketTier || !ticketTier.price || ticketTier.eventId !== eventId || !userId) {
            return res.status(400).json({ error: 'Invalid request' });
        }

        const clientSecret = await paymentsService.createIntent(ticketTier, eventId, userId)

        res.status(200).json({ client_secret: clientSecret, price: ticketTier.price });
    } catch (error) {
        console.error(
            "An error occurred when calling the Stripe API to create a payment intent",
            error
        );
        res.status(500);
        res.send({ error: error });
    }
}
