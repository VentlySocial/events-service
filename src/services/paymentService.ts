import Event from "../models/event";
import { getStripeAccountByOrganizationId, getStripeAccountByUserId } from "./stripeAccountServices";
import Stripe from 'stripe';
import config from "../config/config";
import TicketTier from "../models/ticketTiers";


const stripe = new Stripe(config.stripeApiKey, { apiVersion: '2024-09-30.acacia', typescript: true });
export class PaymentService {

    calculatePrice(baseAmount: number) {
        const baseTicketAmount = Math.round(baseAmount * 100);
        const feeAmount = Math.round(baseTicketAmount * 0.055) + 100;
        const totalAmount = baseTicketAmount + feeAmount;

        return {
            baseTicketAmount,
            feeAmount,
            totalAmount
        };
    }

    
    async createIntent(ticketTier: TicketTier, eventId: number, userId: string) {
        const event = await Event.findByPk(ticketTier?.eventId)

        let account;

        if(event?.organizationId) {
            account = await getStripeAccountByOrganizationId(event.organizationId)
        } else if(event?.userId) {
            account = await getStripeAccountByUserId(event?.userId);
        }

        if (!account) {
            throw new Error('No Stripe account found');
        }

        if(!ticketTier.price) {
            throw new Error('Invalid ticket tier')
        }
        
        const { baseTicketAmount, feeAmount, totalAmount } = this.calculatePrice(ticketTier.price);

        const paymentIntent = await stripe.paymentIntents.create({
            amount: totalAmount,
            currency: 'usd',
            application_fee_amount: feeAmount,
            payment_method_options: { card: { request_three_d_secure: 'automatic' } },
            transfer_data: {
                destination: account.stripeAccountId,
            },
            metadata: {
                eventId: eventId,
                userId: userId,
                baseTicketAmount: baseTicketAmount,
                feeAmount: feeAmount,
                ticketTierId: ticketTier.id
            }
        });

        return paymentIntent.client_secret
    }
} 

export const paymentsService = new PaymentService()