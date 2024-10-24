import express, { Express } from 'express';
import { getAccountForOrganization, getAccountForUser, getAccountSessionForOrganization, getAccountSessionForUser, hasSellerAccount, organizationHasSellerAccount } from '../controllers/stripeController';
import { authenticate } from '../middlewares/auth';
import { checkOrganizationPermission } from '../middlewares/organizationPermissions';
import { performStripeWebhook } from '../controllers/stripeController';

export default function (app: Express) {
    app.get('/payments/accounts', authenticate, getAccountForUser);
    app.get('/payments/accounts/sessions', authenticate, getAccountSessionForUser);
    app.get('/me/payments/sellers/account', authenticate, hasSellerAccount);
    app.get('/organizations/:uuid/payments/accounts', authenticate, checkOrganizationPermission, getAccountForOrganization);
    app.get('/organizations/:uuid/payments/accounts/sessions', authenticate, checkOrganizationPermission, getAccountSessionForOrganization);
    app.get('/organizations/:uuid/payments/sellers/account', authenticate, checkOrganizationPermission, organizationHasSellerAccount);

    app.post('/payments/stripe/webhook', performStripeWebhook);
}
