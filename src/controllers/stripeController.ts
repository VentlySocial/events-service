import config from "../config/config";
import { AuthenticatedRequest } from "../middlewares/auth";
import Stripe from 'stripe';
import { Request, Response } from 'express';
import { createStripeAccount, getStripeAccountByOrganizationId, getStripeAccountByUserId } from '../services/stripeAccountServices';
import { QueryStringParser, QueryValueType } from "../utils/queryStringParser";
import { rsvpService } from '../services/rsvpService';
import { RSVPStatus } from "../models/rsvp";

const stripe = new Stripe(config.stripeApiKey, { apiVersion: '2024-09-30.acacia', typescript: true });

export async function hasSellerAccount(req: AuthenticatedRequest, res: Response) {
    try {
        const userId = req.user?.uuid;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const account = await getStripeAccountByUserId(userId);

        return res.json({ hasAccount: !!account });
    } catch (error) {
        console.error('Error checking seller account:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export async function organizationHasSellerAccount(req: AuthenticatedRequest, res: Response) {
    try {
        const uuid = req.params.uuid;

        const account = await getStripeAccountByOrganizationId(uuid);

        return res.json({ hasAccount: !!account });
    } catch (error) {
        console.error('Error checking seller account:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}


export async function getAccountSessionForUser(req: AuthenticatedRequest, res: Response) {

    try {
        const userId = req.user?.uuid;

        const queryStringParser = new QueryStringParser(req.query);
        const ui = queryStringParser.getAsWithDefault<string>("ui", QueryValueType.STRING, "onboarding");

        const account = await _getStripeAccount(userId!);

        let components: Stripe.AccountSessionCreateParams.Components | undefined = undefined;

        switch (ui) {
            case "onboarding":
                components = {
                    account_onboarding: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        } as any
                    }
                }
                break;
            case "notification_banner":
                components = {
                    notification_banner: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        } as any
                    }
                }
                break;
            case "payouts":
                components = {
                    payouts: {
                        enabled: true,
                        features: {
                            instant_payouts: true,
                            standard_payouts: true,
                            edit_payout_schedule: true,
                            external_account_collection: true,
                        }
                    }
                }
                break;
            case "payments":
                components = {
                    payments: {
                        enabled: true,
                        features: {
                            refund_management: true,
                            dispute_management: true,
                            capture_payments: true,
                            destination_on_behalf_of_charge_management: true,
                        }
                    }
                }
                break;
        }

        if (!components) {
            throw new Error("Invalid UI query string parameter");
        }

        const accountSession = await stripe.accountSessions.create({
            account: account,
            components: components,
        });

        console.log(accountSession);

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

export async function getAccountSessionForOrganization(req: AuthenticatedRequest, res: Response) {

    try {
        const uuid = req.params.uuid;

        const queryStringParser = new QueryStringParser(req.query);
        const ui = queryStringParser.getAsWithDefault<string>("ui", QueryValueType.STRING, "onboarding");

        const account = await _getStripeAccountForOrganization(uuid!);

        let components: Stripe.AccountSessionCreateParams.Components | undefined = undefined;

        switch (ui) {
            case "onboarding":
                components = {
                    account_onboarding: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        } as any
                    }
                }
                break;
            case "notification_banner":
                components = {
                    notification_banner: {
                        enabled: true,
                        features: {
                            external_account_collection: true,
                            disable_stripe_user_authentication: true
                        } as any
                    }
                }
                break;
            case "payouts":
                components = {
                    payouts: {
                        enabled: true,
                        features: {
                            instant_payouts: true,
                            standard_payouts: true,
                            edit_payout_schedule: true,
                            external_account_collection: true,
                        }
                    }
                }
                break;
            case "payments":
                components = {
                    payments: {
                        enabled: true,
                        features: {
                            refund_management: true,
                            dispute_management: true,
                            capture_payments: true,
                            destination_on_behalf_of_charge_management: true,
                        }
                    }
                }
                break;
        }

        if (!components) {
            throw new Error("Invalid UI query string parameter");
        }

        const accountSession = await stripe.accountSessions.create({
            account: account,
            components: components,
        });

        console.log(accountSession);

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

export async function getAccountForOrganization(req: AuthenticatedRequest, res: Response) {

    try {
        const uuid = req.params.uuid;
        const stripeAccountId = await _getStripeAccountForOrganization(uuid!);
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
                business_profile: {
                    name: "Vently",
                    mcc: "7999",
                    url: "https://" + config.webdomain + "/p/" + userId,
                },

                capabilities: {
                    transfers: { requested: true },
                    card_payments: { requested: true }
                },
                settings: {
                    payments: {
                        statement_descriptor: "VENTLYAPP.COM",
                    },
                    card_payments: {
                        statement_descriptor_prefix: "VENTLY",
                    }
                },
                country: "US"
            });

            console.log(account);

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

async function _getStripeAccountForOrganization(organizationId: string) {
    var stripeAccount = await getStripeAccountByOrganizationId(organizationId!);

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
                    organization_id: organizationId
                },
                business_type: "company",
                business_profile: {
                    url: "https://" + config.webdomain + "/communities/" + organizationId,
                },

                capabilities: {
                    transfers: { requested: true },
                    card_payments: { requested: true }
                },
                settings: {
                    payments: {
                        statement_descriptor: "VENTLYAPP.COM",
                    },
                    card_payments: {
                        statement_descriptor_prefix: "VENTLY",
                    }
                },
                country: "US"
            });

            console.log(account);

            stripeAccount = await createStripeAccount(undefined, organizationId, account.id);
        } catch (error) {
            console.error(
                "An error occurred when calling the Stripe API to create an account",
                error
            );
        }
    }

    return stripeAccount!.stripeAccountId!;
}

export async function performStripeWebhook(req: Request, res: Response) {
    try {
        let evt = req.body as Stripe.Event;
        if (config.stripeWebhookSecret) {
            // Get the signature sent by Stripe
            const signature = req.headers['stripe-signature'];
            try {
                evt = stripe.webhooks.constructEvent(
                    req.body,
                    signature!,
                    config.stripeWebhookSecret
                );
            } catch (err: any) {
                console.log(`⚠️  Webhook signature verification failed.`, err.message);
                res.sendStatus(400);
                return;
            }
        }

        // Handle the event
        switch (evt.type) {
            case 'payment_intent.succeeded':
                const paymentIntent = evt.data.object;

                if (paymentIntent.status && paymentIntent.status === "succeeded") {
                    const eventId = parseInt(paymentIntent.metadata["eventId"]);
                    const userId = paymentIntent.metadata["userId"];
                    const ticketTierId = parseInt(paymentIntent.metadata["ticketTierId"]);
                    if (eventId && userId && ticketTierId) {
                        await rsvpService.rsvp(eventId, userId, RSVPStatus.GOING, ticketTierId, paymentIntent.id);
                    }
                }

                console.log(`PaymentIntent for ${paymentIntent.amount} was successful!`);
                break;
            default:
                console.log(`Unhandled event type ${evt.type}.`);
        }

        res.sendStatus(200);
    }
    catch (err) {
        console.log(err);
        res.status(500);
        res.send({ error: err });
    }
}