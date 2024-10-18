import express, { Express } from 'express';
import { getAccountForUser, getAccountSessionForUser, hasSellerAccount } from '../controllers/stripeController';
import { authenticate } from '../middlewares/auth';

export default function (app: Express) {
    app.get('/payments/accounts', authenticate, getAccountForUser);
    app.get('/payments/accounts/sessions', authenticate, getAccountSessionForUser);
    app.get('/me/payments/sellers/account', authenticate, hasSellerAccount);
}
