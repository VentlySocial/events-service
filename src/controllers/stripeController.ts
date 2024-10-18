import config from "../config/config";
import { AuthenticatedRequest } from "../middlewares/auth";
import Stripe from 'stripe';
import { Response } from 'express';
import { createStripeAccount, getStripeAccountByUserId } from '../services/stripeAccountServices';

export async function getAccountSessionForUser(req: AuthenticatedRequest, res: Response) {

    const userId = req.user?.uuid;

    const stripe = new Stripe(config.stripeApiKey);

    var stripeAccount = await getStripeAccountByUserId(userId!);

    if (!stripeAccount) {
        const act = await stripe.accounts.create({ 
            type: 'custom',
            country: 'US',
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
                tax_reporting_us_1099_misc: { requested: true },
            },
        });

        stripeAccount = await createStripeAccount(userId, undefined, act.id);
    }

    const accountSession = await stripe.accountSessions.create({
      account: stripeAccount.stripeAccountId,
      components: {
        account_onboarding: {
          enabled: true,
          features: {
            external_account_collection: true,
          },
        },
      },
    });

    const clientSecret = accountSession.client_secret;

    res.status(200).json({ clientSecret });
}