import config from "../config/config";
import { AuthenticatedRequest } from "../middlewares/auth";
import Stripe from 'stripe';
import { Response } from 'express';
import { createStripeAccount, getStripeAccountByUserId } from '../services/stripeAccountServices';

const stripe = new Stripe(config.stripeApiKey, { apiVersion: '2024-09-30.acacia', typescript: true });

export async function getAccountSessionForUser(req: AuthenticatedRequest, res: Response) {

    const userId = req.user?.uuid;
    try {
        const account = await _getStripeAccount(userId!);

        const accountSession = await stripe.accountSessions.create({
            account: account,
            components: {
                account_onboarding: {
                    enabled: true,
                    features: {
                      external_account_collection: true,
                    },
                  },
                  tax_registrations: {
                    enabled: true,
                  },
                  tax_settings: {
                    enabled: true,
                  },
                payments: {
                    enabled: true,
                    features: {
                      refund_management: true,
                      dispute_management: true,
                      capture_payments: true,
                    }
                  },
                  account_management: {
                    enabled: true,
                    features: {
                      external_account_collection: true,
                    },
                  }
            },
        });

        res.status(200).json({
            client_secret: accountSession.client_secret,
        });
    } catch (error) {
        console.error(
            "An error occurred when calling the Stripe API to create an account session",
            error
        );
        res.status(500);
        res.send({ error: error });
    }
}

export async function getAccountForUser(req: AuthenticatedRequest, res: Response) {

    try {
        const userId = req.user?.uuid;
        const stripeAccountId = await _getStripeAccount(userId!);
        res.status(200).json({ account: stripeAccountId });
    } catch (error) {
        console.error(
            "An error occurred when calling the Stripe API to get an account",
            error
        );
        res.status(500);
        res.send({ error: error });
    }
}

async function _getStripeAccount(userId: string) {
    var stripeAccount = await getStripeAccountByUserId(userId!);

    if (!stripeAccount) {

        try {
            const account = await stripe.accounts.create({
                controller: {
                    stripe_dashboard: {
                        type: "none",
                    },
                    fees: {
                        payer: "application"
                    },
                    losses: {
                        payments: "application"
                    },
                    requirement_collection: "application",
                },
                metadata: {
                    user_id: userId!,
                },
                business_type: "individual",
                capabilities: {
                    transfers: { requested: true },
                    card_payments: { requested: true },
                    tax_reporting_us_1099_k: { requested: true }
                },
                country: "US",
            });

            stripeAccount = await createStripeAccount(userId, undefined, account.id);
        } catch (error) {
            console.error(
                "An error occurred when calling the Stripe API to create an account",
                error
            );
        }
    }

    return stripeAccount!.stripeAccountId!;
}