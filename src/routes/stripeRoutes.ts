import express, { Express } from 'express';
import { getAccountSessionForUser } from '../controllers/stripeController';
import { authenticate } from '../middlewares/auth';

export default function (app: Express) {
    app.get('/payments/accounts', authenticate, getAccountSessionForUser);

}